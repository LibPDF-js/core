/**
 * Form flattening - converts interactive form fields into static page content.
 *
 * This module handles the process of "baking" form field appearances into
 * the page content, making them non-interactive. After flattening:
 * - Field appearances are drawn directly in page content
 * - Widget annotations are removed from pages
 * - The form structure is cleared
 *
 * Use cases:
 * - Creating print-ready PDFs
 * - Archival (remove interactivity)
 * - PDF/A compliance (some profiles disallow forms)
 *
 * PDF Reference: Section 12.7 "Interactive Forms"
 */

import { ContentStreamBuilder } from "#src/content/content-stream";
import {
  concatMatrix,
  drawXObject,
  popGraphicsState,
  pushGraphicsState,
} from "#src/helpers/operators";
import { PdfArray } from "#src/objects/pdf-array";
import { PdfDict } from "#src/objects/pdf-dict";
import { PdfName } from "#src/objects/pdf-name";
import { PdfNumber } from "#src/objects/pdf-number";
import { PdfRef } from "#src/objects/pdf-ref";
import { PdfStream } from "#src/objects/pdf-stream";

import { calculateAppearancePlacement, isVisibleAppearance } from "../appearance-placement";
import type { ObjectRegistry } from "../object-registry";
import { addResource, getOrCreatePageResources } from "../page-attributes";
import { removeAnnotationsFromStructTree } from "../struct-tree";
import { SignatureField, type TerminalField } from "./fields";
import type { FormFont } from "./form-font";
import type { WidgetAnnotation } from "./widget-annotation";

/**
 * Options for form flattening.
 */
export interface FlattenOptions {
  /** Skip appearance update (use if appearances are known good) */
  skipAppearanceUpdate?: boolean;

  /**
   * Force regeneration of all appearances even if they already exist.
   *
   * By default, existing appearances are preserved to maintain styling
   * (backgrounds, borders, rotation) that the generator cannot reproduce.
   * Set this to true to always use generated appearances with new values.
   *
   * Note: Generated appearances may lack custom styling from the original PDF.
   */
  regenerateAppearances?: boolean;

  /** Font to use when regenerating appearances */
  font?: FormFont;

  /** Font size to use (0 = auto) */
  fontSize?: number;

  /**
   * Skip signature fields during flattening.
   *
   * When true, signature fields are preserved as interactive fields while
   * all other fields are flattened. This is useful when you want to flatten
   * filled form data but keep signature fields available for signing.
   *
   * @default false
   */
  skipSignatures?: boolean;
}

/**
 * Interface for AcroForm methods needed by the flattener.
 */
export interface FlattenableForm {
  getFields(): TerminalField[];
  updateAppearances(options?: { forceRegenerate?: boolean }): void;
  getDict(): PdfDict;
  hasSignatures: boolean;
}

/**
 * Interface for page tree access.
 */
export interface PageTreeAccess {
  getPages(): PdfRef[];
}

/**
 * FormFlattener handles converting interactive form fields to static content.
 */
export class FormFlattener {
  private readonly form: FlattenableForm;
  private readonly registry: ObjectRegistry;
  private readonly pageTree: PageTreeAccess | null;
  private readonly catalog: PdfDict | null;

  constructor(
    form: FlattenableForm,
    registry: ObjectRegistry,
    pageTree: PageTreeAccess | null,
    catalog: PdfDict | null = null,
  ) {
    this.form = form;
    this.registry = registry;
    this.pageTree = pageTree;
    this.catalog = catalog;
  }

  /**
   * Flatten all form fields into static page content.
   */
  flatten(options: FlattenOptions = {}): void {
    const allFields = this.form.getFields();
    const skipSignatures = options.skipSignatures ?? false;

    const signatureFields = skipSignatures
      ? allFields.filter(f => f instanceof SignatureField)
      : [];

    // Separate signature fields if we're skipping them
    const fieldsToFlatten = skipSignatures
      ? allFields.filter(f => !(f instanceof SignatureField))
      : allFields;

    // Apply font/size options if provided (only to fields being flattened)
    if (options.font || options.fontSize !== undefined) {
      for (const field of fieldsToFlatten) {
        // Skip read-only fields - they keep their existing appearance
        if (field.isReadOnly()) {
          continue;
        }

        if (options.font) {
          field.setFont(options.font);
        }

        if (options.fontSize !== undefined) {
          field.setFontSize(options.fontSize);
        }
      }
    }

    // Ensure appearances are up-to-date
    if (!options.skipAppearanceUpdate) {
      this.form.updateAppearances({
        forceRegenerate: options.regenerateAppearances,
      });
    }

    // Collect widgets grouped by page (only from fields being flattened)
    const pageWidgets = this.collectWidgetsByPage(fieldsToFlatten);

    // Process each page
    for (const { pageRef, widgets } of pageWidgets.values()) {
      this.flattenWidgetsOnPage(pageRef, widgets);
    }

    // Remove structure tree references (/OBJR kids and /ParentTree entries)
    // to the flattened widgets. In tagged PDFs the structure tree references
    // widget annotations, which would otherwise keep the removed fields
    // reachable and cause full saves to write them back as orphan objects.
    if (this.catalog) {
      const removedWidgetRefs = new Set<PdfRef>();

      for (const field of fieldsToFlatten) {
        for (const widget of field.getWidgets()) {
          if (widget.ref) {
            removedWidgetRefs.add(widget.ref);
          }
        }
      }

      removeAnnotationsFromStructTree(this.catalog, this.registry, removedWidgetRefs);
    }

    // Update form structure
    const dict = this.form.getDict();

    if (signatureFields.length > 0) {
      // Keep signature field refs in /Fields array
      const sigRefs = signatureFields
        .map(f => f.getRef())
        .filter((ref): ref is PdfRef => ref !== null);
      dict.set("Fields", PdfArray.of(...sigRefs));
    } else {
      // Clear form structure completely
      dict.set("Fields", new PdfArray([]));
    }

    dict.delete("NeedAppearances");

    // Remove XFA for hybrid forms (per PDFBox)
    // If we flatten a hybrid PDF but leave XFA, viewers might still try to
    // render the XFA (which would now be invalid/disconnected from the flattened fields)
    dict.delete("XFA");

    // Remove SigFlags if no signatures remain (per PDFBox)
    // After flattening, signature fields are gone, so the flags are meaningless
    if (!this.form.hasSignatures && signatureFields.length === 0) {
      dict.delete("SigFlags");
    }
  }

  /**
   * Collect all widgets grouped by their containing page.
   *
   * @param fields Optional list of fields to collect from. If not provided, uses all form fields.
   */
  private collectWidgetsByPage(
    fields?: TerminalField[],
  ): Map<string, { pageRef: PdfRef; widgets: WidgetAnnotation[] }> {
    const result = new Map<string, { pageRef: PdfRef; widgets: WidgetAnnotation[] }>();
    const fieldsToProcess = fields ?? this.form.getFields();

    for (const field of fieldsToProcess) {
      // Widgets are pre-resolved during field creation (resolveWidgets)
      for (const widget of field.getWidgets()) {
        let pageRef = widget.pageRef;

        // If widget doesn't have /P, try to find its page
        if (!pageRef) {
          pageRef = this.findPageForWidget(widget);
        }

        if (!pageRef) {
          this.registry.addWarning(`Widget without page reference for field "${field.name}"`);
          continue;
        }

        const key = `${pageRef.objectNumber} ${pageRef.generation}`;
        let entry = result.get(key);

        if (!entry) {
          entry = { pageRef, widgets: [] };
          result.set(key, entry);
        }

        entry.widgets.push(widget);
      }
    }

    return result;
  }

  /**
   * Find the page containing a widget by scanning page /Annots arrays.
   * This is expensive but needed for widgets without /P.
   *
   * Uses the PageTree if available for efficient page iteration.
   */
  private findPageForWidget(widget: WidgetAnnotation): PdfRef | null {
    if (!widget.ref) {
      return null;
    }

    // Use the page tree if available
    if (!this.pageTree) {
      this.registry.addWarning("No page tree available; cannot find page for widget without /P");
      return null;
    }

    const pageRefs = this.pageTree.getPages();

    for (const pageRef of pageRefs) {
      const pageDict = this.registry.resolve(pageRef);

      if (!(pageDict instanceof PdfDict)) {
        continue;
      }

      const annots = pageDict.getArray("Annots", this.registry.resolve.bind(this.registry));

      if (!annots) {
        continue;
      }

      for (let i = 0; i < annots.length; i++) {
        const annotRef = annots.at(i);

        // PdfRefs are interned, so we can compare with ===
        if (annotRef instanceof PdfRef && annotRef === widget.ref) {
          return pageRef;
        }
      }
    }

    return null;
  }

  /**
   * Flatten widgets on a single page.
   *
   * Following PDFBox's approach, we:
   * 1. Wrap the existing page content in q...Q (save/restore graphics state)
   * 2. Append our flattened content after the Q
   *
   * This isolates the original page's graphics state from our flattened fields.
   */
  private flattenWidgetsOnPage(pageRef: PdfRef, widgets: WidgetAnnotation[]): void {
    const pageDict = this.registry.resolve(pageRef);

    if (!(pageDict instanceof PdfDict)) {
      return;
    }

    const resolve = this.registry.resolve.bind(this.registry);
    const resources = getOrCreatePageResources(pageDict, resolve);

    // Build flattening content stream
    const content = new ContentStreamBuilder();
    const widgetRefs = new Set<string>();
    let hasVisibleWidgets = false;

    for (const widget of widgets) {
      // Mark every widget for removal up front. Flattening tears down the
      // parent field regardless of whether we can render an appearance, so
      // leaving the widget in the page's /Annots produces an orphaned
      // annotation (a "ghost" form field that Adobe Reader and similar
      // viewers still render and treat as interactive even though the
      // underlying field is gone).
      if (widget.ref) {
        widgetRefs.add(`${widget.ref.objectNumber} ${widget.ref.generation}`);
      }

      // Hidden widgets are removed (above) but not drawn.
      if (this.isWidgetHidden(widget)) {
        continue;
      }

      // Get appearance stream
      const appearance = widget.getNormalAppearance(widget.appearanceState ?? undefined);

      if (!appearance) {
        this.registry.addWarning("Widget without appearance stream skipped during flatten");
        continue;
      }

      // Check appearance stream has valid BBox dimensions
      if (!isVisibleAppearance(appearance, resolve)) {
        continue;
      }

      // Normalize appearance stream - ensure it has required XObject Form entries
      // Some PDFs have appearance streams missing /Subtype /Form which causes
      // rendering failures in some viewers (e.g., Adobe Reader)
      this.normalizeAppearanceStream(appearance);

      // register() always allocates a new object; reuse the stream's ref so
      // we don't write a copy of it.
      const appearanceRef = this.registry.getRef(appearance) ?? this.registry.register(appearance);
      const xObjectName = addResource({
        resources,
        category: "XObject",
        ref: appearanceRef,
        prefix: "FlatField",
        resolve,
      });

      // Calculate transformation matrix
      const matrix = calculateAppearancePlacement(widget.rect, appearance, resolve);

      // Add drawing operators
      content.add(
        pushGraphicsState(),
        concatMatrix(matrix.a, matrix.b, matrix.c, matrix.d, matrix.e, matrix.f),
        drawXObject(`/${xObjectName}`),
        popGraphicsState(),
      );

      hasVisibleWidgets = true;
    }

    // Wrap existing content and append flattened content
    if (hasVisibleWidgets && !content.isEmpty()) {
      this.wrapAndAppendContent(pageDict, content.toBytes());
    }

    // Remove widget annotations from page
    this.removeAnnotations(pageDict, widgetRefs);
  }

  /**
   * Wrap existing page content in q...Q and append new content.
   *
   * Following PDFBox's approach:
   * - Prepend "q\n" to the existing content streams
   * - Append "Q\n" + new content after
   *
   * This isolates the original page's graphics state from our additions.
   */
  private wrapAndAppendContent(page: PdfDict, newContent: Uint8Array): void {
    let existing = page.get("Contents");

    // Resolve indirect reference — /Contents may be a PdfRef pointing to a PdfArray
    // of stream refs. Without resolving, we'd wrap the ref as-is, producing a
    // nested array reference that PDF viewers cannot interpret.
    // Only unwrap if the ref points to an array; if it points to a single stream,
    // keep the PdfRef so it can be placed directly in the new contents array.
    if (existing instanceof PdfRef) {
      const resolved = this.registry.resolve(existing);

      if (resolved instanceof PdfArray) {
        existing = resolved;
      }
    }

    // Create prefix stream with "q\n"
    const prefixBytes = new Uint8Array([0x71, 0x0a]); // "q\n"
    const prefixStream = new PdfStream(new PdfDict(), prefixBytes);
    const prefixRef = this.registry.register(prefixStream);

    // Create suffix stream with "Q\n" + new content
    const suffixBytes = new Uint8Array(2 + newContent.length);
    suffixBytes[0] = 0x51; // "Q"
    suffixBytes[1] = 0x0a; // "\n"
    suffixBytes.set(newContent, 2);
    const suffixStream = new PdfStream(new PdfDict(), suffixBytes);
    const suffixRef = this.registry.register(suffixStream);

    if (!existing) {
      // No existing content - just add our content (no wrapping needed)
      page.set("Contents", suffixRef);
    } else if (existing instanceof PdfArray) {
      // Array of content streams
      // Insert prefix at start, suffix at end
      const newArray = PdfArray.of(prefixRef, ...this.getArrayItems(existing), suffixRef);
      page.set("Contents", newArray);
    } else {
      // Single stream or ref - convert to array with prefix and suffix
      page.set("Contents", PdfArray.of(prefixRef, existing, suffixRef));
    }
  }

  /**
   * Get all items from a PdfArray.
   */
  private getArrayItems(arr: PdfArray): PdfRef[] {
    const items: PdfRef[] = [];

    for (let i = 0; i < arr.length; i++) {
      const item = arr.at(i);

      if (item instanceof PdfRef) {
        items.push(item);
      }
    }

    return items;
  }

  /**
   * Remove specific annotations from page.
   */
  private removeAnnotations(page: PdfDict, toRemove: Set<string>): void {
    const annots = page.getArray("Annots", this.registry.resolve.bind(this.registry));

    if (!annots) {
      return;
    }

    const remaining: PdfRef[] = [];

    for (let i = 0; i < annots.length; i++) {
      const item = annots.at(i);

      if (item instanceof PdfRef) {
        const key = `${item.objectNumber} ${item.generation}`;

        if (toRemove.has(key)) {
          continue;
        }

        // Drop dangling refs (targets that don't exist). Per PDF 1.7
        // §7.3.10 they are null anyway.
        if (this.registry.resolve(item) === null) {
          continue;
        }

        remaining.push(item);
      }
    }

    if (remaining.length === 0) {
      page.delete("Annots");
    } else if (remaining.length < annots.length) {
      // Replace the Annots entry with the filtered array
      page.set("Annots", PdfArray.of(...remaining));
    }
  }

  /**
   * Normalize an appearance stream to ensure it has required XObject Form entries.
   *
   * Per PDF spec, a Form XObject stream requires:
   * - /Subtype /Form (required)
   * - /BBox (required, should already exist for appearance streams)
   * - /FormType 1 (optional, defaults to 1)
   *
   * Some PDFs have appearance streams missing /Subtype /Form, which causes
   * Adobe Reader and other strict viewers to fail rendering.
   */
  private normalizeAppearanceStream(appearance: PdfStream): void {
    // Ensure /Subtype /Form is set (required for XObject Form)
    if (!appearance.has("Subtype")) {
      appearance.set("Subtype", PdfName.of("Form"));
    }

    // Ensure /FormType is set (optional, but good practice)
    if (!appearance.has("FormType")) {
      appearance.set("FormType", new PdfNumber(1));
    }
  }

  /**
   * Check if widget should be skipped (hidden/invisible).
   */
  private isWidgetHidden(widget: WidgetAnnotation): boolean {
    const flags = widget.flags;

    const HIDDEN = 1 << 1; // Bit 2: Hidden
    const INVISIBLE = 1 << 0; // Bit 1: Invisible
    const NO_VIEW = 1 << 5; // Bit 6: NoView

    return (flags & (HIDDEN | INVISIBLE | NO_VIEW)) !== 0;
  }
}

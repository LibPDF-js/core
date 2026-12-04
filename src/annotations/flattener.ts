/**
 * Annotation flattening - converts annotations into static page content.
 *
 * This module handles the process of "baking" annotation appearances into
 * the page content, making them non-interactive. After flattening:
 * - Annotation appearances are drawn directly in page content
 * - Annotations are removed from pages
 *
 * Use cases:
 * - Creating print-ready PDFs
 * - Archival (remove interactivity)
 * - Freezing annotations for distribution
 *
 * PDF Reference: Section 12.5 "Annotations"
 */

import { ContentStreamBuilder } from "#src/content/content-stream";
import {
  calculateAppearancePlacement,
  isVisibleAppearance,
} from "#src/document/appearance-placement";
import type { ObjectRegistry } from "#src/document/object-registry";
import { getOrCreatePageResources } from "#src/document/page-attributes";
import {
  concatMatrix,
  drawXObject,
  popGraphicsState,
  pushGraphicsState,
} from "#src/helpers/operators";
import { parseRect } from "#src/helpers/rect";
import { PdfArray } from "#src/objects/pdf-array";
import { PdfDict } from "#src/objects/pdf-dict";
import { PdfName } from "#src/objects/pdf-name";
import { PdfNumber } from "#src/objects/pdf-number";
import { PdfRef } from "#src/objects/pdf-ref";
import { PdfStream } from "#src/objects/pdf-stream";

import {
  generateHighlightAppearance,
  generateSquigglyAppearance,
  generateStrikeOutAppearance,
  generateUnderlineAppearance,
} from "./appearance";
import { PDFAnnotation } from "./base";
import { createAnnotation, isPopupAnnotation, isWidgetAnnotation } from "./factory";
import {
  PDFHighlightAnnotation,
  PDFSquigglyAnnotation,
  PDFStrikeOutAnnotation,
  PDFUnderlineAnnotation,
} from "./text-markup";
import {
  AnnotationFlags,
  isAnnotationSubtype,
  type AnnotationSubtype,
  type FlattenAnnotationsOptions,
} from "./types";

/**
 * Annotation types that should never be flattened.
 *
 * - Widget: Handled by forms subsystem
 * - Link: No visual representation to flatten
 * - Popup: Auxiliary annotation, removed with parent
 */
const NON_FLATTENABLE_TYPES: AnnotationSubtype[] = ["Widget", "Link", "Popup"];

/**
 * AnnotationFlattener handles converting annotations to static page content.
 */
export class AnnotationFlattener {
  private readonly registry: ObjectRegistry;

  constructor(registry: ObjectRegistry) {
    this.registry = registry;
  }

  /**
   * Flatten annotations on a single page.
   *
   * @param pageDict The page dictionary
   * @param options Flattening options
   * @returns Number of annotations flattened
   */
  flattenPage(pageDict: PdfDict, options: FlattenAnnotationsOptions = {}): number {
    const resolve = this.registry.resolve.bind(this.registry);

    let annots = pageDict.getArray("Annots", resolve);

    if (!annots || annots.length === 0) {
      return 0;
    }

    const resources = getOrCreatePageResources(pageDict, resolve);

    let xObjects = resources.get("XObject", resolve);

    if (!(xObjects instanceof PdfDict)) {
      xObjects = new PdfDict();
      resources.set("XObject", xObjects);
    }

    // Build flattening content stream
    const content = new ContentStreamBuilder();
    const refsToRemove = new Set<string>();

    let xObjectIndex = 0;
    let flattenedCount = 0;

    // Process each annotation
    for (let i = 0; i < annots.length; i++) {
      let entry = annots.at(i);

      if (!entry) {
        continue;
      }

      let annotDict: PdfDict | null = null;
      let annotRef: PdfRef | null = null;

      if (entry instanceof PdfRef) {
        annotRef = entry;

        entry = this.registry.resolve(entry) ?? undefined;
      }

      if (entry instanceof PdfDict) {
        annotDict = entry;
      }

      if (!annotDict) {
        // Dangling ref (target doesn't exist) or resolves to a non-dict.
        // Per PDF 1.7 §7.3.10 such refs are null, remove them from /Annots
        // rather than skipping.
        if (annotRef) {
          refsToRemove.add(`${annotRef.objectNumber} ${annotRef.generation}`);
        }

        continue;
      }

      // Skip Widget annotations (handled by forms subsystem)
      if (isWidgetAnnotation(annotDict)) {
        continue;
      }

      // Skip Popup annotations (removed with parent)
      if (isPopupAnnotation(annotDict)) {
        continue;
      }

      // Get annotation subtype
      // oxlint-disable-next-line typescript/no-unsafe-type-assertion
      const subtypeName = annotDict.getName("Subtype")?.value;

      const subtype = isAnnotationSubtype(subtypeName) ? subtypeName : null;

      if (!subtype) {
        continue;
      }

      // Handle Link annotations specially
      if (subtype === "Link") {
        if (options.removeLinks) {
          // Remove Link annotations for signing security (they contain "hidden behavior")
          if (annotRef) {
            refsToRemove.add(`${annotRef.objectNumber} ${annotRef.generation}`);
          }
        }
      }

      // Skip other non-flattenable types
      if (NON_FLATTENABLE_TYPES.includes(subtype)) {
        continue;
      }

      // Check exclude list
      if (options.exclude?.includes(subtype)) {
        continue;
      }

      // Create annotation wrapper to access methods
      const annotation = createAnnotation(annotDict, annotRef, this.registry);

      // Skip hidden annotations
      if (this.isAnnotationHidden(annotation)) {
        // Still remove from page (they're hidden anyway)
        if (annotRef) {
          refsToRemove.add(`${annotRef.objectNumber} ${annotRef.generation}`);
        }
        continue;
      }

      // Get or generate appearance stream
      let appearance = annotation.getNormalAppearance();

      if (!appearance) {
        // Try to generate appearance
        appearance = this.generateAppearance(annotation);
      }

      if (!appearance) {
        // No appearance and can't generate - remove the annotation
        // (per plan: "annotations without appearances that can't be generated are removed")
        if (annotRef) {
          refsToRemove.add(`${annotRef.objectNumber} ${annotRef.generation}`);
          // Also remove associated popup
          this.markPopupForRemoval(annotDict, refsToRemove);
        }
        continue;
      }

      // Check appearance has valid dimensions
      if (!isVisibleAppearance(appearance, resolve)) {
        if (annotRef) {
          refsToRemove.add(`${annotRef.objectNumber} ${annotRef.generation}`);
          this.markPopupForRemoval(annotDict, refsToRemove);
        }
        continue;
      }

      // Normalize appearance stream (only if needed)
      this.normalizeAppearanceStream(appearance);

      // Add appearance as XObject - reuse existing ref if already registered
      const xObjectName = `FlatAnnot${xObjectIndex++}`;
      let appearanceRef = this.registry.getRef(appearance);

      if (!appearanceRef) {
        appearanceRef = this.registry.register(appearance);
      }

      xObjects.set(xObjectName, appearanceRef);

      const rect = parseRect(annotDict.get("Rect", resolve), resolve) ?? [0, 0, 1, 1];
      const matrix = calculateAppearancePlacement(rect, appearance, resolve);

      // Add drawing operators
      content.add(
        pushGraphicsState(),
        concatMatrix(matrix.a, matrix.b, matrix.c, matrix.d, matrix.e, matrix.f),
        drawXObject(`/${xObjectName}`),
        popGraphicsState(),
      );

      flattenedCount++;

      // Mark annotation and popup for removal
      if (annotRef) {
        refsToRemove.add(`${annotRef.objectNumber} ${annotRef.generation}`);
        this.markPopupForRemoval(annotDict, refsToRemove);
      }
    }

    // Wrap existing content and append flattened content
    if (flattenedCount > 0 && !content.isEmpty()) {
      this.wrapAndAppendContent(pageDict, content.toBytes());
    }

    // Remove flattened annotations from page
    this.removeAnnotations(pageDict, refsToRemove);

    return flattenedCount;
  }

  /**
   * Check if annotation should be skipped (hidden/invisible).
   */
  private isAnnotationHidden(annotation: PDFAnnotation): boolean {
    return (
      annotation.hasFlag(AnnotationFlags.Hidden) ||
      annotation.hasFlag(AnnotationFlags.Invisible) ||
      annotation.hasFlag(AnnotationFlags.NoView)
    );
  }

  /**
   * Generate appearance for annotation types we support.
   */
  private generateAppearance(annotation: PDFAnnotation): PdfStream | null {
    const rect = annotation.rect;

    // Use instanceof checks for annotation types instead of a switch on `type`
    if (annotation instanceof PDFHighlightAnnotation) {
      const highlight = annotation;
      const quadPoints = highlight.quadPoints;
      const color = highlight.color;
      const opacity = highlight.opacity;

      if (!color || quadPoints.length === 0) {
        return null;
      }

      const appearance = generateHighlightAppearance(quadPoints, color, rect, opacity);
      annotation.setNormalAppearance(appearance);

      return appearance;
    }

    if (annotation instanceof PDFUnderlineAnnotation) {
      const underline = annotation;
      const quadPoints = underline.quadPoints;
      const color = underline.color;

      if (!color || quadPoints.length === 0) {
        return null;
      }

      const appearance = generateUnderlineAppearance(quadPoints, color, rect);
      annotation.setNormalAppearance(appearance);

      return appearance;
    }

    if (annotation instanceof PDFStrikeOutAnnotation) {
      const strikeout = annotation;
      const quadPoints = strikeout.quadPoints;
      const color = strikeout.color;

      if (!color || quadPoints.length === 0) {
        return null;
      }

      const appearance = generateStrikeOutAppearance(quadPoints, color, rect);
      annotation.setNormalAppearance(appearance);

      return appearance;
    }

    if (annotation instanceof PDFSquigglyAnnotation) {
      const squiggly = annotation;
      const quadPoints = squiggly.quadPoints;
      const color = squiggly.color;

      if (!color || quadPoints.length === 0) {
        return null;
      }

      const appearance = generateSquigglyAppearance(quadPoints, color, rect);
      annotation.setNormalAppearance(appearance);

      return appearance;
    }

    // For other types, we can only flatten if they already have appearances
    return null;
  }

  /**
   * Mark associated popup annotation for removal.
   */
  private markPopupForRemoval(annotDict: PdfDict, refsToRemove: Set<string>): void {
    const popup = annotDict.get("Popup");

    if (popup instanceof PdfRef) {
      refsToRemove.add(`${popup.objectNumber} ${popup.generation}`);
    }
  }

  /**
   * Normalize an appearance stream to ensure it has required XObject Form entries.
   */
  private normalizeAppearanceStream(appearance: PdfStream): void {
    if (!appearance.has("Subtype")) {
      appearance.set("Subtype", PdfName.of("Form"));
    }

    if (!appearance.has("FormType")) {
      appearance.set("FormType", PdfNumber.of(1));
    }
  }

  /**
   * Wrap existing page content in q...Q and append new content.
   *
   * @todo Consider using PDFPage API for this.
   */
  private wrapAndAppendContent(page: PdfDict, newContent: Uint8Array): void {
    // Don't resolve Contents - we need to preserve the original reference
    const existing = page.get("Contents");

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
      // No existing content - just add our content
      page.set("Contents", suffixRef);

      return;
    }

    // Resolve to check if it's an array, but keep original for building new array
    let resolved = existing;

    if (existing instanceof PdfRef) {
      resolved = this.registry.resolve(existing) ?? existing;
    }

    if (resolved instanceof PdfArray) {
      // Array of content streams - insert prefix at start, suffix at end
      const items: PdfRef[] = [];

      for (let i = 0; i < resolved.length; i++) {
        const item = resolved.at(i);

        if (item instanceof PdfRef) {
          items.push(item);
        }
      }

      const newArray = PdfArray.of(prefixRef, ...items, suffixRef);

      page.set("Contents", newArray);

      return;
    }

    // Single stream or ref - convert to array with prefix and suffix
    // Use the original reference (not resolved object) to keep it as a ref
    page.set("Contents", PdfArray.of(prefixRef, existing, suffixRef));
  }

  /**
   * Remove specific annotations from page.
   *
   * IMPORTANT: If Annots is an indirect reference, we modify the array in-place
   * to preserve the indirection. This is critical for signing: if we convert
   * an indirect Annots to a direct array, then later signing will convert it
   * back to indirect, modifying the page object and potentially breaking
   * signature validation.
   */
  private removeAnnotations(page: PdfDict, toRemove: Set<string>): void {
    if (toRemove.size === 0) {
      return;
    }

    const annotsEntry = page.get("Annots");

    if (!annotsEntry) {
      return;
    }

    // Track if Annots was indirect - we need to preserve this
    const wasIndirect = annotsEntry instanceof PdfRef;
    let annots: PdfArray | undefined;

    if (annotsEntry instanceof PdfRef) {
      const resolved = this.registry.resolve(annotsEntry);

      annots = resolved instanceof PdfArray ? resolved : undefined;
    }

    if (annotsEntry instanceof PdfArray) {
      annots = annotsEntry;
    }

    if (!annots) {
      return;
    }

    // Find indices to remove (in reverse order for safe removal)
    const indicesToRemove: number[] = [];

    for (let i = 0; i < annots.length; i++) {
      const item = annots.at(i);

      if (item instanceof PdfRef) {
        const key = `${item.objectNumber} ${item.generation}`;

        if (toRemove.has(key)) {
          indicesToRemove.push(i);
        }
      }
    }

    if (indicesToRemove.length === 0) {
      return;
    }

    // If Annots was indirect, modify in-place to preserve indirection
    if (wasIndirect) {
      // Remove in reverse order to maintain valid indices
      for (let i = indicesToRemove.length - 1; i >= 0; i--) {
        annots.remove(indicesToRemove[i]);
      }
    } else {
      // Annots was direct - build a new array with remaining items
      const remaining: PdfRef[] = [];

      for (let i = 0; i < annots.length; i++) {
        if (!indicesToRemove.includes(i)) {
          const item = annots.at(i);

          if (item instanceof PdfRef) {
            remaining.push(item);
          }
        }
      }

      page.set("Annots", PdfArray.of(...remaining));
    }
  }
}

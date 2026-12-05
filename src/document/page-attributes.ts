/**
 * `/Resources`, `/MediaBox`, `/CropBox` and `/Rotate` may be set on any
 * ancestor `/Pages` node (PDF 1.7 Table 30). Many producers only set them on
 * the root, so don't read them straight off the page dictionary.
 */

import type { RefResolver } from "#src/helpers/types";
import { PdfDict } from "#src/objects/pdf-dict";
import type { PdfObject } from "#src/objects/pdf-object";
import { PdfRef } from "#src/objects/pdf-ref";

export const INHERITABLE_PAGE_ATTRS = ["Resources", "MediaBox", "CropBox", "Rotate"] as const;

export type InheritablePageAttribute = (typeof INHERITABLE_PAGE_ATTRS)[number];

/** Yields the page, then each ancestor. Stops on a cycle or a broken `/Parent`. */
export function* pageTreeAncestry(page: PdfDict, resolve: RefResolver): Generator<PdfDict> {
  const visited = new Set<PdfDict>();
  let node: PdfDict | null = page;

  while (node && !visited.has(node)) {
    visited.add(node);

    yield node;

    const parent = node.get("Parent", resolve);

    node = parent instanceof PdfDict ? parent : null;
  }
}

/** The nearest value, unresolved (may be a ref). `null` entries count as absent. */
export function getInheritedPageAttribute(
  page: PdfDict,
  name: InheritablePageAttribute,
  resolve: RefResolver,
): PdfObject | null {
  for (const node of pageTreeAncestry(page, resolve)) {
    const value = node.get(name);

    if (value && value.type !== "null") {
      return value;
    }
  }

  return null;
}

/**
 * The nearest value `accept` parses. Rejected (malformed) values don't stop
 * the search, so a broken entry on the page doesn't hide a valid inherited one.
 */
export function findInheritedPageAttribute<T>(
  page: PdfDict,
  name: InheritablePageAttribute,
  resolve: RefResolver,
  accept: (value: PdfObject) => T | null,
): T | null {
  for (const node of pageTreeAncestry(page, resolve)) {
    const value = node.get(name, resolve);

    if (!value) {
      continue;
    }

    const result = accept(value);

    if (result !== null) {
      return result;
    }
  }

  return null;
}

export function getInheritedPageResources(page: PdfDict, resolve: RefResolver): PdfDict | null {
  return findInheritedPageAttribute(page, "Resources", resolve, value =>
    value instanceof PdfDict ? value : null,
  );
}

/**
 * Get the page's `/Resources` dictionary, for adding entries.
 *
 * Inherited resources are copied onto the page, direct sub-dicts (`/Font`, …)
 * included: an empty dict would shadow them and break the existing content.
 * The page's own resources are returned as-is and may be shared with other
 * pages, so add entries with {@link addResource}.
 */
export function getOrCreatePageResources(page: PdfDict, resolve: RefResolver): PdfDict {
  const own = page.get("Resources", resolve);

  if (own instanceof PdfDict) {
    return own;
  }

  const inherited = getInheritedPageResources(page, resolve);
  const resources = inherited ? cloneResources(inherited) : new PdfDict();

  page.set("Resources", resources);

  return resources;
}

/**
 * Resource categories of a `/Resources` dictionary (PDF 1.7 Table 33).
 */
export type ResourceCategory =
  | "ExtGState"
  | "ColorSpace"
  | "Pattern"
  | "Shading"
  | "XObject"
  | "Font"
  | "Properties";

export interface AddResourceOptions {
  resources: PdfDict;
  category: ResourceCategory;
  ref: PdfRef;
  prefix: string;
  resolve: RefResolver;
}

/**
 * The first of `prefix0`, `prefix1`, … not already in `dict`.
 *
 * Never name resources from a counter alone: the dict may hold names from
 * another page sharing it or an earlier flatten pass, and rebinding one
 * changes what existing content draws.
 */
export function uniqueResourceName(dict: PdfDict, prefix: string): string {
  let index = 0;

  while (dict.has(`${prefix}${index}`)) {
    index++;
  }

  return `${prefix}${index}`;
}

/**
 * Add `ref` under `category` in a `/Resources` dictionary and return its
 * name, reusing the existing name if `ref` is already there.
 *
 * Shared resources are modified in place, as in PDFBox and pdf-lib. That's
 * safe because nothing references the new name yet.
 */
export function addResource({
  resources,
  category,
  ref,
  prefix,
  resolve,
}: AddResourceOptions): string {
  let dict = resources.get(category, resolve);

  if (!(dict instanceof PdfDict)) {
    dict = new PdfDict();

    resources.set(category, dict);
  }

  const existing = findResourceName(dict, ref);

  if (existing !== null) {
    return existing;
  }

  const name = uniqueResourceName(dict, prefix);

  dict.set(name, ref);

  return name;
}

function findResourceName(dict: PdfDict, ref: PdfRef): string | null {
  for (const [name, value] of dict) {
    if (
      value instanceof PdfRef &&
      value.objectNumber === ref.objectNumber &&
      value.generation === ref.generation
    ) {
      return name.value;
    }
  }

  return null;
}

function cloneResources(resources: PdfDict): PdfDict {
  const cloned = new PdfDict();

  for (const [key, value] of resources) {
    cloned.set(key, value.type === "dict" ? value.clone() : value);
  }

  return cloned;
}

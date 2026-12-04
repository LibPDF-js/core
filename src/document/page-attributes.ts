/**
 * `/Resources`, `/MediaBox`, `/CropBox` and `/Rotate` may be set on any
 * ancestor `/Pages` node (PDF 1.7 Table 30). Many producers only set them on
 * the root, so don't read them straight off the page dictionary.
 */

import type { RefResolver } from "#src/helpers/types";
import { PdfDict } from "#src/objects/pdf-dict";
import type { PdfObject } from "#src/objects/pdf-object";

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
 * Get a `/Resources` dictionary owned by the page, for adding entries.
 *
 * Inherited resources are copied onto the page: an empty dict would shadow
 * them and break the existing content. Direct sub-dicts (`/Font`, …) are
 * cloned too so new entries don't leak into sibling pages.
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

function cloneResources(resources: PdfDict): PdfDict {
  const cloned = new PdfDict();

  for (const [key, value] of resources) {
    cloned.set(key, value.type === "dict" ? value.clone() : value);
  }

  return cloned;
}

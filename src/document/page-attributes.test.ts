import { PdfArray } from "#src/objects/pdf-array";
import { PdfDict } from "#src/objects/pdf-dict";
import { PdfName } from "#src/objects/pdf-name";
import { PdfNull } from "#src/objects/pdf-null";
import { PdfNumber } from "#src/objects/pdf-number";
import type { PdfObject } from "#src/objects/pdf-object";
import { PdfRef } from "#src/objects/pdf-ref";
import { describe, expect, it } from "vitest";

import {
  findInheritedPageAttribute,
  getInheritedPageAttribute,
  getInheritedPageResources,
  getOrCreatePageResources,
  pageTreeAncestry,
} from "./page-attributes";

function buildTree() {
  const objects = new Map<PdfRef, PdfObject>();
  const resolve = (ref: PdfRef) => objects.get(ref) ?? null;

  const rootRef = PdfRef.of(1);
  const middleRef = PdfRef.of(2);

  const root = PdfDict.of({ Type: PdfName.of("Pages") });
  const middle = PdfDict.of({ Type: PdfName.of("Pages"), Parent: rootRef });
  const page = PdfDict.of({ Type: PdfName.of("Page"), Parent: middleRef });

  objects.set(rootRef, root);
  objects.set(middleRef, middle);

  return { root, middle, page, objects, resolve };
}

const numbers = (...values: number[]) => new PdfArray(values.map(v => PdfNumber.of(v)));

describe("pageTreeAncestry", () => {
  it("yields the page and then each ancestor", () => {
    const { root, middle, page, resolve } = buildTree();

    expect([...pageTreeAncestry(page, resolve)]).toEqual([page, middle, root]);
  });

  it("stops on a /Parent cycle", () => {
    const { root, middle, page, resolve } = buildTree();

    // Root points back at the middle node
    root.set("Parent", PdfRef.of(2));

    expect([...pageTreeAncestry(page, resolve)]).toEqual([page, middle, root]);
  });

  it("stops at a dangling /Parent", () => {
    const page = PdfDict.of({ Parent: PdfRef.of(99) });

    expect([...pageTreeAncestry(page, () => null)]).toEqual([page]);
  });
});

describe("getInheritedPageAttribute", () => {
  it("prefers the page's own value", () => {
    const { root, page, resolve } = buildTree();
    root.set("Rotate", PdfNumber.of(90));
    page.set("Rotate", PdfNumber.of(180));

    expect(getInheritedPageAttribute(page, "Rotate", resolve)).toEqual(PdfNumber.of(180));
  });

  it("finds a value on the nearest ancestor", () => {
    const { root, middle, page, resolve } = buildTree();
    root.set("Rotate", PdfNumber.of(90));
    middle.set("Rotate", PdfNumber.of(270));

    expect(getInheritedPageAttribute(page, "Rotate", resolve)).toEqual(PdfNumber.of(270));
  });

  it("returns the raw value without resolving it", () => {
    const { root, page, resolve } = buildTree();
    const boxRef = PdfRef.of(50);
    root.set("MediaBox", boxRef);

    expect(getInheritedPageAttribute(page, "MediaBox", resolve)).toBe(boxRef);
  });

  it("treats null entries as absent", () => {
    const { root, page, resolve } = buildTree();
    root.set("Rotate", PdfNumber.of(90));
    page.set("Rotate", PdfNull.instance);

    expect(getInheritedPageAttribute(page, "Rotate", resolve)).toEqual(PdfNumber.of(90));
  });

  it("returns null when no node defines the attribute", () => {
    const { page, resolve } = buildTree();

    expect(getInheritedPageAttribute(page, "CropBox", resolve)).toBeNull();
  });
});

describe("findInheritedPageAttribute", () => {
  const acceptNumber = (value: PdfObject) => (value instanceof PdfNumber ? value.value : null);

  it("skips malformed values and keeps walking", () => {
    const { root, page, resolve } = buildTree();
    root.set("Rotate", PdfNumber.of(90));
    page.set("Rotate", PdfName.of("Bogus"));

    expect(findInheritedPageAttribute(page, "Rotate", resolve, acceptNumber)).toBe(90);
  });

  it("resolves indirect values before accepting them", () => {
    const { root, page, resolve, objects } = buildTree();
    const ref = PdfRef.of(60);
    objects.set(ref, numbers(0, 0, 300, 400));
    root.set("MediaBox", ref);

    const result = findInheritedPageAttribute(page, "MediaBox", resolve, value =>
      value instanceof PdfArray ? value.length : null,
    );

    expect(result).toBe(4);
  });
});

describe("getInheritedPageResources", () => {
  it("returns inherited resources without modifying the page", () => {
    const { root, page, resolve } = buildTree();
    const resources = PdfDict.of({ Font: new PdfDict() });
    root.set("Resources", resources);

    expect(getInheritedPageResources(page, resolve)).toBe(resources);
    expect(page.has("Resources")).toBe(false);
  });
});

describe("getOrCreatePageResources", () => {
  it("returns the page's own resources", () => {
    const { page, resolve } = buildTree();
    const resources = new PdfDict();
    page.set("Resources", resources);

    expect(getOrCreatePageResources(page, resolve)).toBe(resources);
  });

  it("resolves indirect page resources", () => {
    const { page, resolve, objects } = buildTree();
    const ref = PdfRef.of(70);
    const resources = new PdfDict();
    objects.set(ref, resources);
    page.set("Resources", ref);

    expect(getOrCreatePageResources(page, resolve)).toBe(resources);
    expect(page.get("Resources")).toBe(ref);
  });

  it("copies inherited resources onto the page instead of shadowing them", () => {
    const { root, page, resolve } = buildTree();
    const fontRef = PdfRef.of(80);
    const fonts = PdfDict.of({ F1: fontRef });
    const procSet = new PdfArray([PdfName.of("PDF")]);
    root.set("Resources", PdfDict.of({ Font: fonts, ProcSet: procSet }));

    const resources = getOrCreatePageResources(page, resolve);

    expect(page.get("Resources")).toBe(resources);
    expect(resources.getDict("Font")?.get("F1")).toBe(fontRef);
    expect(resources.get("ProcSet")).toBe(procSet);
  });

  it("does not leak new entries into the ancestor's resources", () => {
    const { root, page, resolve } = buildTree();
    const fonts = PdfDict.of({ F1: PdfRef.of(80) });
    const inherited = PdfDict.of({ Font: fonts });
    root.set("Resources", inherited);

    const resources = getOrCreatePageResources(page, resolve);
    resources.getDict("Font")!.set("F2", PdfRef.of(81));
    resources.set("XObject", new PdfDict());

    expect(fonts.has("F2")).toBe(false);
    expect(inherited.has("XObject")).toBe(false);
  });

  it("creates an empty dictionary when nothing is inherited", () => {
    const { page, resolve } = buildTree();

    const resources = getOrCreatePageResources(page, resolve);

    expect(resources).toBeInstanceOf(PdfDict);
    expect(page.get("Resources")).toBe(resources);
  });
});

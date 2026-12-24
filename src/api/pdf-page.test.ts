import { rgb } from "#src/helpers/colors";
import { PdfArray } from "#src/objects/pdf-array";
import { PdfDict } from "#src/objects/pdf-dict";
import { PdfName } from "#src/objects/pdf-name";
import { PdfNumber } from "#src/objects/pdf-number";
import type { PdfRef } from "#src/objects/pdf-ref";
import { describe, expect, it } from "vitest";

import { PDF } from "./pdf";
import type { PDFPage } from "./pdf-page";

const numbers = (...values: number[]) => new PdfArray(values.map(v => PdfNumber.of(v)));

function getParent(pdf: PDF, page: PDFPage): PdfDict {
  const parent = page.dict.get("Parent", ref => pdf.getObject(ref));

  if (!(parent instanceof PdfDict)) {
    throw new Error("Page has no parent");
  }

  return parent;
}

/**
 * One-page document, modified by `setup`, then saved and reloaded.
 */
async function buildPage(
  setup: (ctx: { pdf: PDF; page: PDFPage; parent: PdfDict }) => void,
): Promise<{ pdf: PDF; page: PDFPage }> {
  const pdf = PDF.create();
  const page = pdf.addPage({ size: "letter" });

  setup({ pdf, page, parent: getParent(pdf, page) });

  const loaded = await PDF.load(await pdf.save());

  return { pdf: loaded, page: loaded.getPage(0)! };
}

function moveResourcesToParent(pdf: PDF, page: PDFPage): void {
  const resources = page.dict.get("Resources", ref => pdf.getObject(ref));

  if (!(resources instanceof PdfDict)) {
    throw new Error("Page has no resources to move");
  }

  getParent(pdf, page).set("Resources", resources);
  page.dict.delete("Resources");
}

function fontBaseNames(pdf: PDF, resources: PdfDict | undefined): string[] {
  const resolve = (ref: PdfRef) => pdf.getObject(ref);
  const fonts = resources?.getDict("Font", resolve);

  if (!fonts) {
    return [];
  }

  const names: string[] = [];

  for (const [, value] of fonts) {
    const font = value.type === "ref" ? resolve(value) : value;

    if (font instanceof PdfDict) {
      names.push(font.getName("BaseFont", resolve)?.value ?? "");
    }
  }

  return names.sort();
}

describe("PDFPage boxes", () => {
  it("reports width and height for a box with a non-zero origin", async () => {
    const { page } = await buildPage(({ page }) => {
      page.dict.set("MediaBox", numbers(36, 36, 576, 756));
    });

    expect(page.getMediaBox()).toEqual({ x: 36, y: 36, width: 540, height: 720 });
    expect(page.width).toBe(540);
    expect(page.height).toBe(720);
  });

  it.each([
    ["y swapped", [0, 792, 612, 0]],
    ["x swapped", [612, 0, 0, 792]],
    ["both swapped", [612, 792, 0, 0]],
  ] as const)("normalizes an inverted MediaBox (%s)", async (_label, box) => {
    const { page } = await buildPage(({ page }) => {
      page.dict.set("MediaBox", numbers(...box));
    });

    expect(page.getMediaBox()).toEqual({ x: 0, y: 0, width: 612, height: 792 });
    expect(page.width).toBe(612);
    expect(page.height).toBe(792);
  });

  it("normalizes CropBox, BleedBox, TrimBox and ArtBox", async () => {
    const { page } = await buildPage(({ page }) => {
      page.dict.set("CropBox", numbers(600, 780, 12, 12));
      page.dict.set("BleedBox", numbers(606, 786, 6, 6));
      page.dict.set("TrimBox", numbers(590, 770, 22, 22));
      page.dict.set("ArtBox", numbers(500, 700, 100, 100));
    });

    expect(page.getCropBox()).toEqual({ x: 12, y: 12, width: 588, height: 768 });
    expect(page.getBleedBox()).toEqual({ x: 6, y: 6, width: 600, height: 780 });
    expect(page.getTrimBox()).toEqual({ x: 22, y: 22, width: 568, height: 748 });
    expect(page.getArtBox()).toEqual({ x: 100, y: 100, width: 400, height: 600 });

    // CropBox is smaller than MediaBox, so it drives the page size
    expect(page.width).toBe(588);
    expect(page.height).toBe(768);
  });

  describe("clipping to the MediaBox", () => {
    it("clips a CropBox extending past the MediaBox", async () => {
      const { page } = await buildPage(({ page }) => {
        page.dict.set("CropBox", numbers(30, 40, 700, 900));
      });

      expect(page.getCropBox()).toEqual({ x: 30, y: 40, width: 582, height: 752 });
      expect(page.width).toBe(582);
      expect(page.height).toBe(752);
    });

    it("clips a CropBox enclosing the MediaBox to the MediaBox", async () => {
      const { page } = await buildPage(({ page }) => {
        page.dict.set("CropBox", numbers(-50, -50, 700, 900));
      });

      expect(page.getCropBox()).toEqual({ x: 0, y: 0, width: 612, height: 792 });
      expect(page.width).toBe(612);
      expect(page.height).toBe(792);
    });

    it("falls back to the MediaBox for a CropBox outside it", async () => {
      const { page } = await buildPage(({ page }) => {
        page.dict.set("CropBox", numbers(1000, 1000, 1100, 1100));
      });

      expect(page.getCropBox()).toEqual({ x: 0, y: 0, width: 612, height: 792 });
    });

    it("clips BleedBox, TrimBox and ArtBox", async () => {
      const { page } = await buildPage(({ page }) => {
        page.dict.set("BleedBox", numbers(-10, -10, 700, 800));
        page.dict.set("TrimBox", numbers(100, 100, 700, 800));
        page.dict.set("ArtBox", numbers(-10, 100, 300, 900));
      });

      expect(page.getBleedBox()).toEqual({ x: 0, y: 0, width: 612, height: 792 });
      expect(page.getTrimBox()).toEqual({ x: 100, y: 100, width: 512, height: 692 });
      expect(page.getArtBox()).toEqual({ x: 0, y: 100, width: 300, height: 692 });
    });

    it("clips to an offset MediaBox", async () => {
      const { page } = await buildPage(({ page }) => {
        page.dict.set("MediaBox", numbers(20, 30, 632, 822));
        page.dict.set("CropBox", numbers(0, 0, 612, 792));
      });

      expect(page.getCropBox()).toEqual({ x: 20, y: 30, width: 592, height: 762 });
    });
  });

  it("resolves an indirect MediaBox", async () => {
    const { page } = await buildPage(({ pdf, page }) => {
      page.dict.set("MediaBox", pdf.register(numbers(0, 0, 300, 400)));
    });

    expect(page.getMediaBox()).toEqual({ x: 0, y: 0, width: 300, height: 400 });
  });

  it("falls back to the default size for a zero-area MediaBox", async () => {
    const { page } = await buildPage(({ page }) => {
      page.dict.set("MediaBox", numbers(0, 0, 612, 0));
    });

    expect(page.getMediaBox()).toEqual({ x: 0, y: 0, width: 612, height: 792 });
  });

  it("falls back to MediaBox for a malformed CropBox", async () => {
    const { page } = await buildPage(({ page }) => {
      page.dict.set("MediaBox", numbers(0, 0, 300, 400));
      page.dict.set("CropBox", new PdfArray([PdfNumber.of(0), PdfName.of("Bad")]));
    });

    expect(page.getCropBox()).toEqual({ x: 0, y: 0, width: 300, height: 400 });
  });

  describe("inheritance", () => {
    it("inherits MediaBox from the parent /Pages node", async () => {
      const { page } = await buildPage(({ page, parent }) => {
        parent.set("MediaBox", numbers(0, 0, 300, 400));
        page.dict.delete("MediaBox");
      });

      expect(page.getMediaBox()).toEqual({ x: 0, y: 0, width: 300, height: 400 });
      expect(page.width).toBe(300);
      expect(page.height).toBe(400);
    });

    it("prefers the page's own MediaBox over an inherited one", async () => {
      const { page } = await buildPage(({ page, parent }) => {
        parent.set("MediaBox", numbers(0, 0, 300, 400));
        page.dict.set("MediaBox", numbers(0, 0, 500, 600));
      });

      expect(page.getMediaBox()).toEqual({ x: 0, y: 0, width: 500, height: 600 });
    });

    it("uses the inherited MediaBox when the page's own is malformed", async () => {
      const { page } = await buildPage(({ page, parent }) => {
        parent.set("MediaBox", numbers(0, 0, 300, 400));
        page.dict.set("MediaBox", numbers(0, 0));
      });

      expect(page.getMediaBox()).toEqual({ x: 0, y: 0, width: 300, height: 400 });
    });

    it("inherits CropBox from the parent /Pages node", async () => {
      const { page } = await buildPage(({ parent }) => {
        parent.set("CropBox", numbers(50, 50, 550, 750));
      });

      expect(page.getCropBox()).toEqual({ x: 50, y: 50, width: 500, height: 700 });
    });

    it("does not inherit BleedBox, TrimBox or ArtBox", async () => {
      const { page } = await buildPage(({ parent }) => {
        parent.set("BleedBox", numbers(1, 1, 2, 2));
        parent.set("TrimBox", numbers(1, 1, 2, 2));
        parent.set("ArtBox", numbers(1, 1, 2, 2));
      });

      const cropBox = page.getCropBox();

      expect(page.getBleedBox()).toEqual(cropBox);
      expect(page.getTrimBox()).toEqual(cropBox);
      expect(page.getArtBox()).toEqual(cropBox);
    });
  });
});

describe("PDFPage rotation", () => {
  it("inherits /Rotate from the parent /Pages node", async () => {
    const { page } = await buildPage(({ parent }) => {
      parent.set("Rotate", PdfNumber.of(90));
    });

    expect(page.rotation).toBe(90);

    expect(page.width).toBe(792);
    expect(page.height).toBe(612);
  });

  it("prefers the page's own /Rotate", async () => {
    const { page } = await buildPage(({ page, parent }) => {
      parent.set("Rotate", PdfNumber.of(90));
      page.dict.set("Rotate", PdfNumber.of(180));
    });

    expect(page.rotation).toBe(180);
  });

  it("setRotation(0) overrides an inherited rotation", async () => {
    const { pdf, page } = await buildPage(({ parent }) => {
      parent.set("Rotate", PdfNumber.of(90));
    });

    page.setRotation(0);

    expect(page.rotation).toBe(0);

    const reloaded = await PDF.load(await pdf.save());

    expect(reloaded.getPage(0)!.rotation).toBe(0);
  });

  it("setRotation(0) removes /Rotate when nothing is inherited", async () => {
    const { page } = await buildPage(({ page }) => {
      page.dict.set("Rotate", PdfNumber.of(90));
    });

    page.setRotation(0);

    expect(page.rotation).toBe(0);
    expect(page.dict.has("Rotate")).toBe(false);
  });
});

describe("PDFPage inherited resources", () => {
  it("keeps inherited resources when drawing on the page", async () => {
    const { pdf, page } = await buildPage(({ pdf, page }) => {
      page.drawText("Original", { x: 50, y: 700, font: "Times-Roman" });
      moveResourcesToParent(pdf, page);
    });

    page.drawText("Added", { x: 50, y: 600, font: "Courier" });

    const resources = page.dict.getDict("Resources", ref => pdf.getObject(ref));

    expect(fontBaseNames(pdf, resources)).toEqual(["Courier", "Times-Roman"]);
  });

  it("does not modify the parent's resources when drawing", async () => {
    const { pdf, page } = await buildPage(({ pdf, page }) => {
      page.drawText("Original", { x: 50, y: 700, font: "Times-Roman" });
      moveResourcesToParent(pdf, page);
    });

    page.drawText("Added", { x: 50, y: 600, font: "Courier" });

    const parentResources = getParent(pdf, page).getDict("Resources", ref => pdf.getObject(ref));

    expect(fontBaseNames(pdf, parentResources)).toEqual(["Times-Roman"]);
  });

  it("form flatten keeps inherited resources", async () => {
    const { pdf, page } = await buildPage(({ pdf, page }) => {
      page.drawText("Original", { x: 50, y: 700, font: "Times-Roman" });

      const field = pdf.getOrCreateForm().createTextField("name");
      page.drawField(field, { x: 50, y: 500, width: 200, height: 20 });
      field.setValue("Filled");

      moveResourcesToParent(pdf, page);
    });

    pdf.getForm()!.flatten();

    const resolve = (ref: PdfRef) => pdf.getObject(ref);
    const resources = page.dict.getDict("Resources", resolve);

    expect(fontBaseNames(pdf, resources)).toContain("Times-Roman");
    expect(resources?.getDict("XObject", resolve)?.has("FlatField0")).toBe(true);
  });

  it("annotation flatten keeps inherited resources", async () => {
    const { pdf, page } = await buildPage(({ pdf, page }) => {
      page.drawText("Original", { x: 50, y: 700, font: "Times-Roman" });
      page.addHighlightAnnotation({
        rect: { x: 50, y: 700, width: 100, height: 14 },
        color: rgb(1, 1, 0),
      });

      moveResourcesToParent(pdf, page);
    });

    expect(page.flattenAnnotations()).toBe(1);

    const resolve = (ref: PdfRef) => pdf.getObject(ref);
    const resources = page.dict.getDict("Resources", resolve);

    expect(fontBaseNames(pdf, resources)).toContain("Times-Roman");
    expect(resources?.getDict("XObject", resolve)?.has("FlatAnnot0")).toBe(true);
  });
});

describe("embedPage boxes and inheritance", () => {
  function getBBox(pdf: PDF, ref: PdfRef): number[] {
    const xobject = pdf.getObject(ref);

    if (!(xobject instanceof PdfDict)) {
      throw new Error("Embedded page is not a dictionary");
    }

    const bbox = xobject.getArray("BBox")!;

    return bbox.toArray().map(item => (item instanceof PdfNumber ? item.value : Number.NaN));
  }

  it("uses the MediaBox corners for the BBox when the origin is offset", async () => {
    const { pdf: source } = await buildPage(({ page }) => {
      page.dict.set("MediaBox", numbers(36, 36, 576, 756));
    });

    const target = PDF.create();
    const embedded = await target.embedPage(source, 0);

    expect(getBBox(target, embedded.ref)).toEqual([36, 36, 576, 756]);
    expect(embedded.box).toEqual({ x: 36, y: 36, width: 540, height: 720 });
    expect(embedded.width).toBe(540);
    expect(embedded.height).toBe(720);
  });

  it("produces a non-empty BBox for an inverted MediaBox", async () => {
    const { pdf: source } = await buildPage(({ page }) => {
      page.dict.set("MediaBox", numbers(0, 792, 612, 0));
    });

    const target = PDF.create();
    const embedded = await target.embedPage(source, 0);

    expect(getBBox(target, embedded.ref)).toEqual([0, 0, 612, 792]);
  });

  it("embeds only the visible CropBox region", async () => {
    const { pdf: source } = await buildPage(({ page }) => {
      page.dict.set("CropBox", numbers(30, 40, 582, 752));
    });

    const target = PDF.create();
    const embedded = await target.embedPage(source, 0);

    expect(getBBox(target, embedded.ref)).toEqual([30, 40, 582, 752]);
    expect(embedded.box).toEqual({ x: 30, y: 40, width: 552, height: 712 });
    expect(embedded.width).toBe(552);
    expect(embedded.height).toBe(712);
  });

  it("uses an inherited MediaBox", async () => {
    const { pdf: source } = await buildPage(({ page, parent }) => {
      parent.set("MediaBox", numbers(0, 0, 300, 400));
      page.dict.delete("MediaBox");
    });

    const target = PDF.create();
    const embedded = await target.embedPage(source, 0);

    expect(getBBox(target, embedded.ref)).toEqual([0, 0, 300, 400]);
  });

  it("copies inherited resources into the embedded page", async () => {
    const { pdf: source } = await buildPage(({ pdf, page }) => {
      page.drawText("Original", { x: 50, y: 700, font: "Times-Roman" });
      moveResourcesToParent(pdf, page);
    });

    const target = PDF.create();
    const embedded = await target.embedPage(source, 0);
    const xobject = target.getObject(embedded.ref) as PdfDict;
    const resources = xobject.getDict("Resources", ref => target.getObject(ref));

    expect(fontBaseNames(target, resources)).toEqual(["Times-Roman"]);
  });
});

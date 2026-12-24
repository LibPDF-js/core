/**
 * Regression test: flattened fields rendered mirrored when their /Rect named
 * the corners top-first (e.g. `[171.9 500.9 531.6 484.6]`). The negative
 * height became a `1 0 0 -1 x y cm` placement.
 */

import { PDF } from "#src/api/pdf";
import { rgb } from "#src/helpers/colors";
import { PdfArray } from "#src/objects/pdf-array";
import { PdfDict } from "#src/objects/pdf-dict";
import { PdfName } from "#src/objects/pdf-name";
import { PdfNumber } from "#src/objects/pdf-number";
import { PdfRef } from "#src/objects/pdf-ref";
import { PdfStream } from "#src/objects/pdf-stream";
import { describe, expect, it } from "vitest";

interface CmOperator {
  a: number;
  b: number;
  c: number;
  d: number;
  e: number;
  f: number;
}

function getCmOperators(pdf: PDF, pageIndex: number): CmOperator[] {
  const page = pdf.getPage(pageIndex)!;
  const resolve = (ref: PdfRef) => pdf.getObject(ref);
  const contents = page.dict.get("Contents", resolve);

  const streams: PdfStream[] = [];

  if (contents instanceof PdfStream) {
    streams.push(contents);
  } else if (contents instanceof PdfArray) {
    for (const item of contents) {
      const resolved = item instanceof PdfRef ? resolve(item) : item;

      if (resolved instanceof PdfStream) {
        streams.push(resolved);
      }
    }
  }

  const text = streams.map(s => new TextDecoder().decode(s.getDecodedData())).join("\n");
  const pattern =
    /(-?[\d.]+)\s+(-?[\d.]+)\s+(-?[\d.]+)\s+(-?[\d.]+)\s+(-?[\d.]+)\s+(-?[\d.]+)\s+cm/g;

  return [...text.matchAll(pattern)].map(m => ({
    a: Number(m[1]),
    b: Number(m[2]),
    c: Number(m[3]),
    d: Number(m[4]),
    e: Number(m[5]),
    f: Number(m[6]),
  }));
}

function setRect(dict: PdfDict, rect: [number, number, number, number]): void {
  dict.set("Rect", new PdfArray(rect.map(n => PdfNumber.of(n))));
}

describe("Flatten with inverted /Rect", () => {
  describe("form fields", () => {
    it("reports widget rect normalized to lower-left / upper-right", () => {
      const pdf = PDF.create();
      pdf.addPage({ size: "a4" });
      const form = pdf.getOrCreateForm();
      const field = form.createTextField("country");

      pdf.getPage(0)!.drawField(field, { x: 170, y: 480, width: 360, height: 16 });

      const widget = field.getWidgets()[0];

      setRect(widget.dict, [170, 496, 530, 480]);
      expect(widget.rect).toEqual([170, 480, 530, 496]);

      setRect(widget.dict, [530, 480, 170, 496]);
      expect(widget.rect).toEqual([170, 480, 530, 496]);

      setRect(widget.dict, [530, 496, 170, 480]);
      expect(widget.rect).toEqual([170, 480, 530, 496]);

      expect(widget.width).toBe(360);
      expect(widget.height).toBe(16);
    });

    it.each([
      ["y1 > y2", [170, 496, 530, 480]],
      ["x1 > x2", [530, 480, 170, 496]],
      ["both swapped", [530, 496, 170, 480]],
    ] as const)("draws the appearance upright when %s", async (_label, rect) => {
      const pdf = PDF.create();
      pdf.addPage({ size: "a4" });
      const form = pdf.getOrCreateForm();
      const field = form.createTextField("country");

      pdf.getPage(0)!.drawField(field, { x: 170, y: 480, width: 360, height: 16 });
      setRect(field.getWidgets()[0].dict, [...rect]);

      // Round-trip so the widget comes from a parsed file, like a real upload
      const loaded = await PDF.load(await pdf.save());
      const loadedForm = loaded.getForm()!;

      loadedForm.getTextField("country")!.setValue("AUSTRIA");
      loadedForm.flatten();

      const cms = getCmOperators(loaded, 0);

      expect(cms).toHaveLength(1);

      const [cm] = cms;

      expect(cm.a).toBeCloseTo(1);
      expect(cm.d).toBeCloseTo(1);

      expect(cm.e).toBeCloseTo(170);
      expect(cm.f).toBeCloseTo(480);
    });

    it("draws the appearance upright when its /BBox is inverted", () => {
      const pdf = PDF.create();
      pdf.addPage({ size: "a4" });
      const form = pdf.getOrCreateForm();
      const field = form.createTextField("country");

      pdf.getPage(0)!.drawField(field, { x: 170, y: 480, width: 360, height: 16 });
      field.setValue("AUSTRIA");

      const appearance = field.getWidgets()[0].getNormalAppearance()!;
      appearance.set("BBox", new PdfArray([360, 16, 0, 0].map(n => PdfNumber.of(n))));

      form.flatten({ skipAppearanceUpdate: true });

      const cms = getCmOperators(pdf, 0);

      expect(cms).toEqual([{ a: 1, b: 0, c: 0, d: 1, e: 170, f: 480 }]);
    });

    it("keeps normal rects unchanged", async () => {
      const pdf = PDF.create();
      pdf.addPage({ size: "a4" });
      const form = pdf.getOrCreateForm();
      const field = form.createTextField("country");

      pdf.getPage(0)!.drawField(field, { x: 170, y: 480, width: 360, height: 16 });
      field.setValue("AUSTRIA");
      form.flatten();

      const [cm] = getCmOperators(pdf, 0);

      expect(cm).toEqual({ a: 1, b: 0, c: 0, d: 1, e: 170, f: 480 });
    });
  });

  describe("annotations", () => {
    it.each([
      ["y1 > y2", [100, 714, 300, 700]],
      ["x1 > x2", [300, 700, 100, 714]],
      ["both swapped", [300, 714, 100, 700]],
    ] as const)("draws the appearance upright when %s", (_label, rect) => {
      const pdf = PDF.create();
      const page = pdf.addPage();

      const highlight = page.addHighlightAnnotation({
        rect: { x: 100, y: 700, width: 200, height: 14 },
        color: rgb(1, 1, 0),
      });

      setRect(highlight.dict, [...rect]);

      expect(page.flattenAnnotations()).toBe(1);

      const cms = getCmOperators(pdf, 0);

      expect(cms).toHaveLength(1);

      const [cm] = cms;

      expect(cm.a).toBeGreaterThan(0);
      expect(cm.d).toBeGreaterThan(0);
    });

    it("draws the appearance upright when its /BBox is inverted", () => {
      const pdf = PDF.create();
      const page = pdf.addPage();

      const highlight = page.addHighlightAnnotation({
        rect: { x: 100, y: 700, width: 200, height: 14 },
        color: rgb(1, 1, 0),
      });

      const appearance = new PdfStream(
        PdfDict.of({
          Type: PdfName.of("XObject"),
          Subtype: PdfName.of("Form"),
          BBox: new PdfArray([200, 14, 0, 0].map(n => PdfNumber.of(n))),
        }),
        new TextEncoder().encode("0 0 200 14 re f"),
      );
      highlight.setNormalAppearance(appearance);

      expect(page.flattenAnnotations()).toBe(1);

      expect(getCmOperators(pdf, 0)).toEqual([{ a: 1, b: 0, c: 0, d: 1, e: 100, f: 700 }]);
    });
  });
});

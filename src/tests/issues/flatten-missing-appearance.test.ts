/**
 * Regression test: flatten() dropped the value of a field whose widget had
 * /V but no /AP. Producers that set /NeedAppearances leave the drawing to the
 * viewer, so the flattener has to generate the stream or the page is blank.
 */

import { PDF } from "#src/api/pdf";
import { PdfNumber } from "#src/objects/pdf-number";
import { PdfString } from "#src/objects/pdf-string";
import { describe, expect, it } from "vitest";

describe("Flatten a field that has a value but no appearance", () => {
  it("draws the text of a field whose /AP was removed", async () => {
    const pdf = PDF.create();
    const page = pdf.addPage({ width: 400, height: 200 });
    const form = pdf.getOrCreateForm();
    const field = form.createTextField("company");

    page.drawField(field, { x: 50, y: 100, width: 250, height: 20 });
    field.setValue("Example Ltd");

    const copy = await PDF.load(await pdf.save());

    for (const widget of copy.getForm()!.getTextField("company")!.getWidgets()) {
      widget.dict.delete("AP");
    }

    const doc = await PDF.load(await copy.save());

    doc.flattenAll();

    const out = await PDF.load(await doc.save());

    expect(out.getPage(0)!.extractText().text).toContain("Example Ltd");
  });

  it("draws a read-only field that has a value but no appearance", async () => {
    const pdf = PDF.create();
    const page = pdf.addPage({ width: 400, height: 200 });
    const form = pdf.getOrCreateForm();
    const field = form.createTextField("company");

    page.drawField(field, { x: 50, y: 100, width: 250, height: 20 });
    field.setValue("Example Ltd");
    // /Ff bit 1 is ReadOnly. Set after the value so the field stays writable
    // long enough to receive it.
    field.getDict().set("Ff", PdfNumber.of(1));

    const copy = await PDF.load(await pdf.save());

    for (const widget of copy.getForm()!.getTextField("company")!.getWidgets()) {
      widget.dict.delete("AP");
    }

    const doc = await PDF.load(await copy.save());

    expect(doc.getForm()!.getTextField("company")!.isReadOnly()).toBe(true);

    doc.flattenAll();

    const out = await PDF.load(await doc.save());

    expect(out.getPage(0)!.extractText().text).toContain("Example Ltd");
  });

  it("names the field when its value cannot be drawn", async () => {
    const pdf = PDF.create();
    const page = pdf.addPage({ width: 400, height: 200 });
    const form = pdf.getOrCreateForm();
    const field = form.createTextField("company");

    page.drawField(field, { x: 50, y: 100, width: 250, height: 20 });
    field.setValue("Example Ltd");

    const copy = await PDF.load(await pdf.save());
    const loaded = copy.getForm()!.getTextField("company")!;

    for (const widget of loaded.getWidgets()) {
      widget.dict.delete("AP");
    }

    // The standard font cannot draw this character, and there is no embedded
    // font to fall back on, so generating the appearance has to fail loudly.
    loaded.getDict().set("V", PdfString.fromString("例"));

    expect(() => copy.getForm()!.flatten()).toThrow(/company/);
  });
});

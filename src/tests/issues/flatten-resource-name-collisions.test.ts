/**
 * Regression test: flattening drew appearances from other fields.
 *
 * The bug: both flatteners named their XObjects `FlatField0`, `FlatField1`, …
 * (or `FlatAnnot…`) from a counter that restarted on every page and call,
 * replacing entries existing content still drew:
 *
 * - Pages sharing one `/Resources` object (as LibreOffice writes them) all
 *   drew the last page's appearances: values vanished and a signature stamp
 *   was repeated on other pages.
 * - Flattening a page again (Documenso does on upload and twice when sealing)
 *   replaced the earlier pass's appearances.
 */

import { PDF } from "#src/api/pdf";
import { rgb } from "#src/helpers/colors";
import { PdfDict } from "#src/objects/pdf-dict";
import { PdfRef } from "#src/objects/pdf-ref";
import { saveTestOutput } from "#src/test-utils";
import { describe, expect, it } from "vitest";

const VALUES = ["ALPHA", "BRAVO", "CHARLIE"];

/**
 * One text field per page, filled with `values[i]`, with every page pointing
 * at a single indirect `/Resources` object, like LibreOffice output.
 */
async function buildSharedResourcesForm(values: string[]): Promise<PDF> {
  const pdf = PDF.create();
  const form = pdf.getOrCreateForm();

  for (const [index, value] of values.entries()) {
    const page = pdf.addPage({ size: "letter" });
    page.drawText(`Page ${index + 1}`, { x: 50, y: 740, font: "Helvetica" });

    const field = form.createTextField(`field${index}`);
    page.drawField(field, { x: 50, y: 600, width: 300, height: 24 });
    field.setValue(value);
  }

  const pages = pdf.getPages();
  const shared = pages[0].dict.getDict("Resources", ref => pdf.getObject(ref));

  if (!shared) {
    throw new Error("First page has no resources");
  }

  const sharedRef = pdf.register(shared);

  for (const page of pages) {
    page.dict.set("Resources", sharedRef);
  }

  return PDF.load(await pdf.save());
}

async function reload(pdf: PDF): Promise<PDF> {
  return PDF.load(await pdf.save());
}

function pageTexts(pdf: PDF): string[] {
  return pdf.getPages().map(page => page.extractText().text);
}

function expectEachPageShowsOnlyItsValue(pdf: PDF, values: string[]): void {
  const texts = pageTexts(pdf);

  for (const [index, value] of values.entries()) {
    expect(texts[index]).toContain(`Page ${index + 1}`);
    expect(texts[index]).toContain(value);

    for (const other of values.filter(v => v !== value)) {
      expect(texts[index]).not.toContain(other);
    }
  }
}

describe("flatten: resource names on shared resources", () => {
  it("draws each page's own field values", async () => {
    const pdf = await buildSharedResourcesForm(VALUES);

    pdf.getForm()!.flatten();

    const saved = await pdf.save();
    await saveTestOutput("issues/flatten-shared-resources.pdf", saved);

    expectEachPageShowsOnlyItsValue(await PDF.load(saved), VALUES);
  });

  it("draws each page's own values through Documenso's normalize + seal flow", async () => {
    // Upload: normalizePdf()
    let pdf = await buildSharedResourcesForm(VALUES);

    pdf.flattenLayers();
    pdf.getForm()!.flatten();
    pdf.flattenAnnotations();
    pdf = await reload(pdf);

    // Seal: flattenAll(), overlay every page, flattenAll() again
    pdf.flattenAll();

    const overlay = PDF.create();
    overlay.addPage({ size: "letter" }).drawText("SIGNED", { x: 400, y: 50, font: "Helvetica" });
    const overlayDoc = await reload(overlay);

    for (const page of pdf.getPages()) {
      page.drawPage(await pdf.embedPage(overlayDoc, 0));
    }

    pdf.flattenAll();

    const saved = await pdf.save({ useXRefStream: true });
    await saveTestOutput("issues/flatten-shared-resources-documenso-flow.pdf", saved);

    const sealed = await PDF.load(saved);

    expectEachPageShowsOnlyItsValue(sealed, VALUES);

    for (const text of pageTexts(sealed)) {
      expect(text).toContain("SIGNED");
    }
  });
});

describe("flatten: resource names across repeated passes", () => {
  it("keeps fields flattened by an earlier pass", async () => {
    let pdf = PDF.create();

    const first = pdf.getOrCreateForm().createTextField("first");
    pdf.addPage({ size: "letter" }).drawField(first, { x: 50, y: 700, width: 200, height: 24 });
    first.setValue("FIRST");

    pdf.getForm()!.flatten();
    pdf = await reload(pdf);

    const second = pdf.getOrCreateForm().createTextField("second");
    pdf.getPage(0)!.drawField(second, { x: 50, y: 600, width: 200, height: 24 });
    second.setValue("SECOND");

    pdf.getForm()!.flatten();

    const text = (await reload(pdf)).getPage(0)!.extractText().text;

    expect(text).toContain("FIRST");
    expect(text).toContain("SECOND");
  });

  it("keeps annotations flattened by an earlier pass", async () => {
    let pdf = PDF.create();
    pdf.addPage({ size: "letter" }).addHighlightAnnotation({
      rect: { x: 50, y: 700, width: 100, height: 14 },
      color: rgb(1, 1, 0),
    });

    pdf.flattenAnnotations();
    pdf = await reload(pdf);
    pdf.getPage(0)!.addUnderlineAnnotation({
      rect: { x: 50, y: 600, width: 100, height: 14 },
      color: rgb(0, 0, 1),
    });

    pdf.flattenAnnotations();

    const reloaded = await reload(pdf);
    const resolve = (ref: PdfRef) => reloaded.getObject(ref);
    const xobjects = reloaded
      .getPage(0)!
      .dict.getDict("Resources", resolve)
      ?.getDict("XObject", resolve);
    const appearances = [...(xobjects ?? new PdfDict())]
      .filter(([name]) => name.value.startsWith("FlatAnnot"))
      .map(([, ref]) => String(ref));

    expect(new Set(appearances).size).toBe(2);
  });
});

describe("flatten: appearance stream refs", () => {
  it("draws the existing appearance stream instead of a copy", async () => {
    const pdf = await buildSharedResourcesForm(["ALPHA"]);
    const widget = pdf.getForm()!.getFields()[0].getWidgets()[0];
    const appearanceRef = widget.dict.getDict("AP")?.get("N");

    expect(appearanceRef).toBeInstanceOf(PdfRef);

    pdf.getForm()!.flatten({ skipAppearanceUpdate: true });

    const resolve = (ref: PdfRef) => pdf.getObject(ref);
    const xobjects = pdf
      .getPage(0)!
      .dict.getDict("Resources", resolve)
      ?.getDict("XObject", resolve);

    expect([...(xobjects ?? new PdfDict())].map(([, ref]) => ref)).toContain(appearanceRef);
  });
});

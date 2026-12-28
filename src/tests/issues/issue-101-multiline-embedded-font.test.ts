/**
 * Regression tests for issue #101:
 * "A multi-line value makes a text field ignore its embedded font and fall back to /Helv"
 *
 * @see https://github.com/LibPDF-js/core/issues/101
 */

import { PDF } from "#src/api/pdf";
import { loadFixture } from "#src/test-utils";
import { beforeAll, describe, expect, it } from "vitest";

let fontBytes: Uint8Array;
let fallbackBytes: Uint8Array;

beforeAll(async () => {
  fontBytes = await loadFixture("fonts", "ttf/LiberationSans-Regular.ttf");
  fallbackBytes = await loadFixture("fonts", "ttf/DejaVuSans.ttf");
});

function setup(defaultFontOnly = false) {
  const pdf = PDF.create();
  const page = pdf.addPage();
  const font = pdf.embedFont(fontBytes);
  const form = pdf.getOrCreateForm();

  if (defaultFontOnly) {
    form.acroForm().setDefaultFont(font);
  }

  let count = 0;

  function render(value: string) {
    const field = form.createTextField("notes" + count++, {
      ...(defaultFontOnly ? {} : { font }),
      fontSize: 10,
      multiline: true,
    });
    page.drawField(field, { x: 50, y: 600, width: 300, height: 80 });
    field.setValue(value);
    const stream = field.getWidgets()[0].getNormalAppearance()!;
    const content = new TextDecoder().decode(stream.getDecodedData());
    const fontName = selectedFont(content)?.slice(1) ?? "";
    return {
      field,
      content,
      fontResource: stream.getDict("Resources")?.getDict("Font")?.get(fontName),
    };
  }

  return { pdf, form, font, render };
}

function selectedFont(content: string): string | undefined {
  return content.match(/(\/\S+)\s+[\d.]+\s+Tf/)?.[1];
}

function shownText(content: string): string[] {
  return [...content.matchAll(/(<[0-9A-Fa-f]*>|\((?:\\.|[^\\)])*\))\s*Tj/g)].map(m => m[1]);
}

describe("Issue #101: Multiline text fields with embedded fonts", () => {
  it("uses the embedded font for a single-line value", () => {
    const { font, render } = setup();
    const { content } = render("2019 – 2024");

    expect(font.canEncode("2019 – 2024")).toBe(true);
    expect(selectedFont(content)).toMatch(/^\/F\d+$/);
    expect(shownText(content)[0]).toMatch(/^</);
  });

  it.each([
    ["LF", "\n"],
    ["CRLF", "\r\n"],
    ["CR", "\r"],
  ])("uses the embedded font for values separated by %s", (_name, separator) => {
    const { font, render } = setup();
    const first = render("First line");
    const second = render("2019 – 2024");
    const value = ["First line", "2019 – 2024"].join(separator);
    const { field, content, fontResource } = render(value);
    expect(fontResource).toBe(font.ref);

    expect(font.canEncode(separator)).toBe(false);
    expect(selectedFont(content)).toBe(selectedFont(first.content));
    expect(content).not.toContain("/Helv");
    expect(shownText(content)).toEqual([...shownText(first.content), ...shownText(second.content)]);
    expect(field.getValue()).toBe(value);
  });

  it("uses the form's default embedded font for multiline values", () => {
    const { font, render } = setup(true);
    const single = render("Grüße");
    const { content, fontResource } = render("\nGrüße\n");

    expect(fontResource).toBe(font.ref);
    expect(selectedFont(content)).toBe(selectedFont(single.content));
    expect(content).not.toContain("/Helv");
    expect(shownText(content)).toContain(shownText(single.content)[0]);
  });

  it("still falls back to another font when a displayed character is unsupported", () => {
    const { pdf, form, font, render } = setup();
    const fallback = pdf.embedFont(fallbackBytes);
    form.acroForm().setDefaultFont(fallback);

    const unsupported = ["Ж", "Ω", "→", "✓"].find(c => !font.canEncode(c) && fallback.canEncode(c));
    expect(unsupported).toBeDefined();

    const single = render(unsupported!);
    const { content, fontResource } = render("First line\n" + unsupported);

    expect(fontResource).toBe(fallback.ref);
    expect(fontResource).not.toBe(font.ref);
    expect(shownText(content)).toContain(shownText(single.content)[0]);
    expect(content).not.toContain("/Helv");
  });

  it("falls back to Helvetica when no font can encode the displayed characters", () => {
    const { font, render } = setup();
    expect(font.canEncode("中")).toBe(false);

    const { content } = render("First line\n中");
    expect(selectedFont(content)).toBe("/Helv");
  });
});

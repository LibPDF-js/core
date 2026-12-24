import { PdfArray } from "#src/objects/pdf-array";
import { PdfDict } from "#src/objects/pdf-dict";
import { PdfName } from "#src/objects/pdf-name";
import { PdfNumber } from "#src/objects/pdf-number";
import { PdfRef } from "#src/objects/pdf-ref";
import { describe, expect, it } from "vitest";

import { intersectRect, normalizeRect, parseRect, rectToBounds } from "./rect";

const numbers = (...values: number[]) => new PdfArray(values.map(v => PdfNumber.of(v)));

describe("normalizeRect", () => {
  it("leaves lower-left / upper-right corners unchanged", () => {
    expect(normalizeRect(10, 20, 110, 70)).toEqual([10, 20, 110, 70]);
  });

  it("swaps y when the top edge comes first", () => {
    expect(normalizeRect(10, 70, 110, 20)).toEqual([10, 20, 110, 70]);
  });

  it("swaps x when the right edge comes first", () => {
    expect(normalizeRect(110, 20, 10, 70)).toEqual([10, 20, 110, 70]);
  });

  it("swaps both when upper-right comes first", () => {
    expect(normalizeRect(110, 70, 10, 20)).toEqual([10, 20, 110, 70]);
  });

  it("handles negative coordinates", () => {
    expect(normalizeRect(-5, 10, -50, -10)).toEqual([-50, -10, -5, 10]);
  });
});

describe("parseRect", () => {
  it("parses and normalizes a numeric array", () => {
    expect(parseRect(numbers(171.934, 500.895, 531.559, 484.589))).toEqual([
      171.934, 484.589, 531.559, 500.895,
    ]);
  });

  it("ignores entries beyond the fourth", () => {
    expect(parseRect(numbers(0, 0, 10, 20, 99))).toEqual([0, 0, 10, 20]);
  });

  it("returns null for arrays with fewer than four entries", () => {
    expect(parseRect(numbers(0, 0, 10))).toBeNull();
  });

  it("returns null when an entry is not a number", () => {
    expect(
      parseRect(new PdfArray([PdfNumber.of(0), PdfName.of("X"), PdfNumber.of(1), PdfNumber.of(1)])),
    ).toBeNull();
  });

  it("returns null for non-arrays and missing values", () => {
    expect(parseRect(undefined)).toBeNull();
    expect(parseRect(null)).toBeNull();
    expect(parseRect(PdfNumber.of(5))).toBeNull();
    expect(parseRect(new PdfDict())).toBeNull();
  });

  it("resolves an indirect array", () => {
    const ref = PdfRef.of(10, 0);
    const resolve = (r: PdfRef) => (r === ref ? numbers(0, 50, 100, 0) : null);

    expect(parseRect(ref, resolve)).toEqual([0, 0, 100, 50]);
  });

  it("resolves indirect entries", () => {
    const ref = PdfRef.of(11, 0);
    const resolve = (r: PdfRef) => (r === ref ? PdfNumber.of(50) : null);
    const arr = new PdfArray([PdfNumber.of(0), ref, PdfNumber.of(100), PdfNumber.of(0)]);

    expect(parseRect(arr, resolve)).toEqual([0, 0, 100, 50]);
  });

  it("returns null for indirect entries without a resolver", () => {
    const arr = new PdfArray([
      PdfNumber.of(0),
      PdfRef.of(11, 0),
      PdfNumber.of(100),
      PdfNumber.of(0),
    ]);

    expect(parseRect(arr)).toBeNull();
  });
});

describe("intersectRect", () => {
  it("returns the overlapping region", () => {
    expect(intersectRect([30, 40, 700, 900], [0, 0, 612, 792])).toEqual([30, 40, 612, 792]);
  });

  it("returns the inner rect when one contains the other", () => {
    expect(intersectRect([-50, -50, 700, 900], [0, 0, 612, 792])).toEqual([0, 0, 612, 792]);
    expect(intersectRect([10, 10, 20, 20], [0, 0, 612, 792])).toEqual([10, 10, 20, 20]);
  });

  it("returns null when the rects only touch or don't overlap", () => {
    expect(intersectRect([0, 0, 10, 10], [10, 0, 20, 10])).toBeNull();
    expect(intersectRect([0, 0, 10, 10], [20, 20, 30, 30])).toBeNull();
  });
});

describe("rectToBounds", () => {
  it("converts corners to origin and size", () => {
    expect(rectToBounds([36, 36, 576, 756])).toEqual({ x: 36, y: 36, width: 540, height: 720 });
  });

  it("never produces negative sizes for unnormalized input", () => {
    expect(rectToBounds([612, 792, 0, 0])).toEqual({ x: 0, y: 0, width: 612, height: 792 });
  });
});

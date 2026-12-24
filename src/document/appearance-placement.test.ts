import { PdfArray } from "#src/objects/pdf-array";
import { PdfDict } from "#src/objects/pdf-dict";
import { PdfNumber } from "#src/objects/pdf-number";
import { PdfStream } from "#src/objects/pdf-stream";
import { describe, expect, it } from "vitest";

import {
  calculateAppearancePlacement,
  getAppearanceBBox,
  getAppearanceMatrix,
  isVisibleAppearance,
} from "./appearance-placement";

const numbers = (...values: number[]) => new PdfArray(values.map(v => PdfNumber.of(v)));
const resolve = () => null;

function appearance(entries: { BBox?: number[]; Matrix?: number[] }): PdfStream {
  const dict = new PdfDict();

  if (entries.BBox) {
    dict.set("BBox", numbers(...entries.BBox));
  }

  if (entries.Matrix) {
    dict.set("Matrix", numbers(...entries.Matrix));
  }

  return new PdfStream(dict);
}

function toArray(m: { a: number; b: number; c: number; d: number; e: number; f: number }) {
  return [m.a, m.b, m.c, m.d, m.e, m.f].map(v => Math.round(v * 1000) / 1000 + 0);
}

describe("getAppearanceBBox", () => {
  it("normalizes an inverted BBox", () => {
    expect(getAppearanceBBox(appearance({ BBox: [360, 16, 0, 0] }), resolve)).toEqual([
      0, 0, 360, 16,
    ]);
  });

  it("returns null when BBox is missing", () => {
    expect(getAppearanceBBox(appearance({}), resolve)).toBeNull();
  });
});

describe("getAppearanceMatrix", () => {
  it("defaults to identity", () => {
    expect(getAppearanceMatrix(appearance({}), resolve).isIdentity()).toBe(true);
  });

  it("reads the Matrix entry", () => {
    expect(
      toArray(getAppearanceMatrix(appearance({ Matrix: [0, 1, -1, 0, 16, 0] }), resolve)),
    ).toEqual([0, 1, -1, 0, 16, 0]);
  });
});

describe("isVisibleAppearance", () => {
  it("is true for a BBox with area, in either corner order", () => {
    expect(isVisibleAppearance(appearance({ BBox: [0, 0, 10, 10] }), resolve)).toBe(true);
    expect(isVisibleAppearance(appearance({ BBox: [10, 10, 0, 0] }), resolve)).toBe(true);
  });

  it("is false for a zero-area or missing BBox", () => {
    expect(isVisibleAppearance(appearance({ BBox: [0, 0, 10, 0] }), resolve)).toBe(false);
    expect(isVisibleAppearance(appearance({}), resolve)).toBe(false);
  });
});

describe("calculateAppearancePlacement", () => {
  it("translates a same-size appearance to the rect origin", () => {
    const m = calculateAppearancePlacement(
      [170, 480, 530, 496],
      appearance({ BBox: [0, 0, 360, 16] }),
      resolve,
    );

    expect(toArray(m)).toEqual([1, 0, 0, 1, 170, 480]);
  });

  it("scales the appearance to fit the rect", () => {
    const m = calculateAppearancePlacement(
      [100, 100, 300, 200],
      appearance({ BBox: [0, 0, 100, 50] }),
      resolve,
    );

    expect(toArray(m)).toEqual([2, 0, 0, 2, 100, 100]);
  });

  it("accounts for a BBox with a non-zero origin", () => {
    const m = calculateAppearancePlacement(
      [100, 100, 200, 150],
      appearance({ BBox: [10, 20, 110, 70] }),
      resolve,
    );

    expect(toArray(m)).toEqual([1, 0, 0, 1, 90, 80]);
  });

  it("never mirrors an inverted BBox", () => {
    const m = calculateAppearancePlacement(
      [170, 480, 530, 496],
      appearance({ BBox: [360, 16, 0, 0] }),
      resolve,
    );

    expect(toArray(m)).toEqual([1, 0, 0, 1, 170, 480]);
  });

  it("fits the rotated bounds when the appearance has a Matrix", () => {
    // 90° rotation: a 100×20 BBox becomes 20×100, spanning x ∈ [-20, 0]
    const ap = appearance({ BBox: [0, 0, 100, 20], Matrix: [0, 1, -1, 0, 0, 0] });
    const m = calculateAppearancePlacement([50, 50, 70, 150], ap, resolve);

    expect(toArray(m)).toEqual([1, 0, 0, 1, 70, 50]);
  });

  it("falls back to a unit BBox when it is missing", () => {
    const m = calculateAppearancePlacement([10, 10, 20, 30], appearance({}), resolve);

    expect(toArray(m)).toEqual([10, 0, 0, 20, 10, 10]);
  });
});

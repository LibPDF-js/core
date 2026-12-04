/**
 * PDF rectangles may name any two opposite corners (PDF 1.7 §7.9.5), e.g.
 * `[left top right bottom]`. Read them through `parseRect` rather than
 * destructuring: `x2 - x1` on an unnormalized rect is negative, which mirrors
 * anything placed with it.
 */

import type { Rect } from "#src/annotations/types";
import type { RefResolver } from "#src/helpers/types";
import type { PdfObject } from "#src/objects/pdf-object";

/** Normalized corners: `[llx, lly, urx, ury]`. */
export type RectCorners = [number, number, number, number];

export function normalizeRect(x1: number, y1: number, x2: number, y2: number): RectCorners {
  return [Math.min(x1, x2), Math.min(y1, y2), Math.max(x1, x2), Math.max(y1, y2)];
}

/**
 * Parse a PDF rectangle into normalized corners, or `null` if it isn't an
 * array of at least four numbers.
 */
export function parseRect(
  value: PdfObject | null | undefined,
  resolver?: RefResolver,
): RectCorners | null {
  const arr = value?.type === "ref" && resolver ? resolver(value) : value;

  if (arr?.type !== "array" || arr.length < 4) {
    return null;
  }

  const coords: number[] = [];

  for (let i = 0; i < 4; i++) {
    const item = arr.at(i, resolver);

    if (item?.type !== "number") {
      return null;
    }

    coords.push(item.value);
  }

  const [x1, y1, x2, y2] = coords;

  return normalizeRect(x1, y1, x2, y2);
}

/** The overlap of two rectangles, or `null` if they don't overlap with positive area. */
export function intersectRect(a: RectCorners, b: RectCorners): RectCorners | null {
  const llx = Math.max(a[0], b[0]);
  const lly = Math.max(a[1], b[1]);
  const urx = Math.min(a[2], b[2]);
  const ury = Math.min(a[3], b[3]);

  if (urx <= llx || ury <= lly) {
    return null;
  }

  return [llx, lly, urx, ury];
}

export function rectToBounds(corners: RectCorners): Rect {
  const [llx, lly, urx, ury] = normalizeRect(...corners);

  return { x: llx, y: lly, width: urx - llx, height: ury - lly };
}

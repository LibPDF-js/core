/**
 * Placing appearance streams into page content when flattening
 * (PDF 1.7 §12.5.5). Shared by the form and annotation flatteners.
 */

import { Matrix } from "#src/helpers/matrix";
import { parseRect, type RectCorners } from "#src/helpers/rect";
import type { RefResolver } from "#src/helpers/types";
import type { PdfStream } from "#src/objects/pdf-stream";

export function getAppearanceBBox(appearance: PdfStream, resolve: RefResolver): RectCorners | null {
  return parseRect(appearance.get("BBox", resolve), resolve);
}

export function getAppearanceMatrix(appearance: PdfStream, resolve: RefResolver): Matrix {
  const arr = appearance.getArray("Matrix", resolve);

  if (!arr || arr.length < 6) {
    return Matrix.identity();
  }

  const values: number[] = [];

  for (let i = 0; i < 6; i++) {
    const item = arr.at(i, resolve);

    values.push(item?.type === "number" ? item.value : 0);
  }

  const [a, b, c, d, e, f] = values;

  return new Matrix(a, b, c, d, e, f);
}

/** Per PDFBox, appearances without a non-zero-area /BBox are not drawn. */
export function isVisibleAppearance(appearance: PdfStream, resolve: RefResolver): boolean {
  const bbox = getAppearanceBBox(appearance, resolve);

  if (!bbox) {
    return false;
  }

  const [llx, lly, urx, ury] = bbox;

  return urx - llx > 0 && ury - lly > 0;
}

/**
 * Matrix placing an appearance into `rect`, as PDFBox does: the /BBox,
 * transformed by the appearance /Matrix (which carries any rotation), is
 * fitted to `rect` with a translate + scale.
 */
export function calculateAppearancePlacement(
  rect: RectCorners,
  appearance: PdfStream,
  resolve: RefResolver,
): Matrix {
  const [rx1, ry1, rx2, ry2] = rect;
  const rectWidth = rx2 - rx1;
  const rectHeight = ry2 - ry1;

  const bounds = getTransformedBBox(appearance, resolve);

  const scaleX = bounds.width !== 0 ? rectWidth / bounds.width : 1;
  const scaleY = bounds.height !== 0 ? rectHeight / bounds.height : 1;

  const translateX = rx1 - bounds.x * scaleX;
  const translateY = ry1 - bounds.y * scaleY;

  return new Matrix(scaleX, 0, 0, scaleY, translateX, translateY);
}

function getTransformedBBox(
  appearance: PdfStream,
  resolve: RefResolver,
): { x: number; y: number; width: number; height: number } {
  const [bx1, by1, bx2, by2] = getAppearanceBBox(appearance, resolve) ?? [0, 0, 1, 1];
  const matrix = getAppearanceMatrix(appearance, resolve);

  if (matrix.isIdentity()) {
    return { x: bx1, y: by1, width: bx2 - bx1, height: by2 - by1 };
  }

  const corners = [
    matrix.transformPoint(bx1, by1),
    matrix.transformPoint(bx2, by1),
    matrix.transformPoint(bx2, by2),
    matrix.transformPoint(bx1, by2),
  ];

  const xs = corners.map(p => p.x);
  const ys = corners.map(p => p.y);
  const minX = Math.min(...xs);
  const minY = Math.min(...ys);

  return {
    x: minX,
    y: minY,
    width: Math.max(...xs) - minX,
    height: Math.max(...ys) - minY,
  };
}

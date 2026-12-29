import { crc32, deflateSync } from "node:zlib";
import { describe, expect, it } from "vitest";

import { isPng, parsePng } from "./png";

function pngChunk(type: string, data: Uint8Array): Uint8Array {
  const chunk = new Uint8Array(12 + data.length);
  const view = new DataView(chunk.buffer);

  view.setUint32(0, data.length);
  chunk.set(new TextEncoder().encode(type), 4);
  chunk.set(data, 8);
  view.setUint32(8 + data.length, crc32(chunk.subarray(4, 8 + data.length)));

  return chunk;
}

/** Build a PNG from scanlines that already start with a filter byte. */
function png(
  width: number,
  height: number,
  depth: number,
  colorType: number,
  interlace: number,
  raw: Uint8Array,
  palette?: Uint8Array,
): Uint8Array {
  const header = new Uint8Array(13);
  const view = new DataView(header.buffer);

  view.setUint32(0, width);
  view.setUint32(4, height);
  header.set([depth, colorType, 0, 0, interlace], 8);

  const parts = [
    new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    pngChunk("IHDR", header),
  ];

  if (palette) {
    parts.push(pngChunk("PLTE", palette));
  }

  parts.push(pngChunk("IDAT", deflateSync(raw)), pngChunk("IEND", new Uint8Array()));

  const bytes = new Uint8Array(parts.reduce((sum, part) => sum + part.length, 0));
  let offset = 0;

  for (const part of parts) {
    bytes.set(part, offset);
    offset += part.length;
  }

  return bytes;
}

describe("isPng", () => {
  it("returns true for PNG signature", () => {
    const bytes = new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
    expect(isPng(bytes)).toBe(true);
  });

  it("returns false for JPEG data", () => {
    const jpeg = new Uint8Array([0xff, 0xd8, 0xff, 0xe0, 0x00, 0x10]);
    expect(isPng(jpeg)).toBe(false);
  });

  it("returns false for empty data", () => {
    expect(isPng(new Uint8Array(0))).toBe(false);
  });

  it("returns false for data too short", () => {
    expect(isPng(new Uint8Array([0x89, 0x50, 0x4e]))).toBe(false);
  });
});

describe("parsePng", () => {
  it("throws for invalid PNG", () => {
    const notPng = new Uint8Array([0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00]);
    expect(() => parsePng(notPng)).toThrow("Invalid PNG: missing signature");
  });

  it("throws for missing IHDR", () => {
    // PNG signature but nothing else
    const bytes = new Uint8Array([
      0x89,
      0x50,
      0x4e,
      0x47,
      0x0d,
      0x0a,
      0x1a,
      0x0a,
      // IEND chunk (empty)
      0x00,
      0x00,
      0x00,
      0x00, // length 0
      0x49,
      0x45,
      0x4e,
      0x44, // "IEND"
      0xae,
      0x42,
      0x60,
      0x82, // CRC
    ]);
    expect(() => parsePng(bytes)).toThrow("Invalid PNG: missing IHDR chunk");
  });

  it("unpacks 1-bit grayscale rows that share bytes", () => {
    const parsed = parsePng(png(16, 2, 1, 0, 0, new Uint8Array([0, 0x55, 0x55, 0, 0xaa, 0xaa])));

    expect(parsed.info.bitDepth).toBe(8);
    expect(parsed.info.colorSpace).toBe("DeviceGray");
    expect([...parsed.pixels.subarray(0, 4)]).toEqual([0, 255, 0, 255]);
    expect([...parsed.pixels.subarray(16, 20)]).toEqual([255, 0, 255, 0]);
    expect(parsed.pixels).toHaveLength(32);
  });

  it("unpacks a 2-bit indexed row and the padding bits after it", () => {
    // Five pixels at 2 bits leave 6 bits of padding in the second byte, and the
    // next row must not read those padding bits as pixels.
    const parsed = parsePng(
      png(
        5,
        2,
        2,
        3,
        0,
        new Uint8Array([0, 0x1b, 0x00, 0, 0xe4, 0x00]),
        new Uint8Array([255, 0, 0, 0, 255, 0, 0, 0, 255, 255, 255, 255]),
      ),
    );

    expect(parsed.info.bitDepth).toBe(8);
    expect([...parsed.pixels.subarray(0, 15)]).toEqual([
      255, 0, 0, 0, 255, 0, 0, 0, 255, 255, 255, 255, 255, 0, 0,
    ]);
    expect([...parsed.pixels.subarray(15, 30)]).toEqual([
      255, 255, 255, 0, 0, 255, 0, 255, 0, 255, 0, 0, 255, 0, 0,
    ]);
  });

  it("reduces 16-bit RGB to its high byte", () => {
    const parsed = parsePng(
      png(
        2,
        1,
        16,
        2,
        0,
        new Uint8Array([0, 0xff, 0xff, 0xff, 0xff, 0, 0, 0, 0, 0, 0, 0xff, 0xff]),
      ),
    );

    expect(parsed.info.bitDepth).toBe(8);
    expect([...parsed.pixels]).toEqual([255, 255, 0, 0, 0, 255]);
  });

  it("reduces 16-bit RGBA colour and alpha separately", () => {
    const parsed = parsePng(
      png(1, 1, 16, 6, 0, new Uint8Array([0, 0xff, 0xff, 0xff, 0xff, 0, 0, 0xff, 0xff])),
    );

    expect([...parsed.pixels]).toEqual([255, 255, 0]);
    expect([...(parsed.alpha ?? [])]).toEqual([255]);
  });

  it("de-interlaces an Adam7 grayscale pixel", () => {
    const parsed = parsePng(png(1, 1, 8, 0, 1, new Uint8Array([0, 0x80])));

    expect([...parsed.pixels]).toEqual([0x80]);
  });
});

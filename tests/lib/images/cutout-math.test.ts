import { describe, expect, it } from "vitest";
import { alphaBBox, hangerLayout, normalizeMask, shoulderSpan, toInputTensor } from "@/lib/images/cutout-math";

describe("toInputTensor", () => {
  it("writes ImageNet-normalised planes in R, G, B order", () => {
    const rgba = new Uint8ClampedArray(16);
    rgba.set([255, 0, 128, 255], 0);
    rgba.set([0, 255, 0, 255], 4);
    const t = toInputTensor(rgba, 2);
    expect(t).toHaveLength(12);
    expect(t[0]).toBeCloseTo((1 - 0.485) / 0.229, 4);
    expect(t[1]).toBeCloseTo((0 - 0.485) / 0.229, 4);
    expect(t[4]).toBeCloseTo((0 - 0.456) / 0.224, 4);
    expect(t[5]).toBeCloseTo((1 - 0.456) / 0.224, 4);
    expect(t[8]).toBeCloseTo((128 / 255 - 0.406) / 0.225, 4);
  });
});

describe("normalizeMask", () => {
  it("stretches the mask to 0..1", () => {
    expect(Array.from(normalizeMask(new Float32Array([0.2, 0.6, 1.0])))).toEqual([0, 0.5, 1]);
  });
  it("returns zeros for a flat mask", () => {
    expect(Array.from(normalizeMask(new Float32Array([0.4, 0.4])))).toEqual([0, 0]);
  });
});

describe("alphaBBox", () => {
  it("finds the box of visible pixels", () => {
    const w = 5;
    const h = 4;
    const a = new Uint8ClampedArray(w * h);
    a[1 * w + 1] = 255;
    a[2 * w + 3] = 200;
    expect(alphaBBox(a, w, h)).toEqual({ x0: 1, y0: 1, x1: 3, y1: 2 });
  });
  it("returns null when nothing is visible", () => {
    expect(alphaBBox(new Uint8ClampedArray(9), 3, 3)).toBeNull();
  });
});

describe("shoulderSpan", () => {
  it("reads the garment width near the top", () => {
    const w = 10;
    const h = 20;
    const a = new Uint8ClampedArray(w * h);
    for (let x = 3; x <= 6; x++) a[0 * w + x] = 255;
    for (let y = 1; y < h; y++) for (let x = 1; x <= 8; x++) a[y * w + x] = 255;
    expect(shoulderSpan(a, w, h)).toEqual({ left: 1, right: 8 });
  });
});

describe("hangerLayout", () => {
  it("puts the hook above the shoulders and the bar across them", () => {
    const l = hangerLayout({ width: 400, height: 1000, left: 80, right: 320 });
    expect(l.padTop).toBe(110);
    expect(l.canvasWidth).toBe(400);
    expect(l.canvasHeight).toBe(1110);
    expect(l.cx).toBe(200);
    expect(l.barHalf).toBe(114);
    expect(l.hookTop).toBe(4);
    expect(l.apexY).toBeGreaterThanOrEqual(l.padTop);
    expect(l.barY).toBeGreaterThan(l.apexY + 20);
  });
});

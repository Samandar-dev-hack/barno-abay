const MEAN = [0.485, 0.456, 0.406];
const STD = [0.229, 0.224, 0.225];

export function toInputTensor(rgba: Uint8ClampedArray, size: number): Float32Array {
  const plane = size * size;
  const out = new Float32Array(plane * 3);
  for (let i = 0; i < plane; i++) {
    for (let c = 0; c < 3; c++) out[c * plane + i] = (rgba[i * 4 + c] / 255 - MEAN[c]) / STD[c];
  }
  return out;
}

export function normalizeMask(raw: Float32Array): Float32Array {
  let min = Infinity;
  let max = -Infinity;
  for (const v of raw) {
    if (v < min) min = v;
    if (v > max) max = v;
  }
  const range = max - min;
  return raw.map((v) => (range > 1e-6 ? (v - min) / range : 0));
}

export function alphaBBox(alpha: ArrayLike<number>, w: number, h: number, threshold = 24) {
  let x0 = w;
  let y0 = h;
  let x1 = -1;
  let y1 = -1;
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      if (alpha[y * w + x] > threshold) {
        if (x < x0) x0 = x;
        if (x > x1) x1 = x;
        if (y < y0) y0 = y;
        if (y > y1) y1 = y;
      }
    }
  }
  return x1 < 0 ? null : { x0, y0, x1, y1 };
}

export function shoulderSpan(alpha: ArrayLike<number>, w: number, h: number) {
  const rows = Math.max(2, Math.round(h * 0.06));
  let left = w;
  let right = -1;
  for (let y = 0; y < Math.min(rows, h); y++) {
    for (let x = 0; x < w; x++) {
      if (alpha[y * w + x] > 128) {
        if (x < left) left = x;
        if (x > right) right = x;
      }
    }
  }
  return right < 0 ? { left: 0, right: w - 1 } : { left, right };
}

export function hangerLayout(g: { width: number; height: number; left: number; right: number }) {
  const padTop = Math.round(g.height * 0.11);
  const cx = Math.round((g.left + g.right) / 2);
  const barHalf = Math.round(Math.min(g.width * 0.42, ((g.right - g.left) / 2) * 0.95));
  return {
    padTop,
    canvasWidth: g.width,
    canvasHeight: g.height + padTop,
    cx,
    barHalf,
    barY: padTop + Math.round(g.height * 0.04),
    apexY: padTop + Math.round(g.height * 0.006),
    hookTop: Math.max(2, Math.round(padTop * 0.04)),
    hookR: Math.max(4, Math.round(padTop * 0.2)),
    stroke: Math.max(3, Math.round(g.width * 0.022)),
  };
}

import { ImageDecodeError } from "./resize";
import { alphaBBox, hangerLayout, normalizeMask, shoulderSpan, toInputTensor } from "./cutout-math";

const MODEL_URL = "/models/u2netp.onnx";
const ORT_URL = "https://cdn.jsdelivr.net/npm/onnxruntime-web@1.31.1/dist/ort.wasm.min.mjs";
const INPUT = 320;
const WORK_MAX = 1200;
const OUT_MAX_HEIGHT = 1400;

type Ort = typeof import("onnxruntime-web");
let sessionPromise: Promise<{ ort: Ort; session: import("onnxruntime-web").InferenceSession }> | null = null;

function loadSession() {
  if (!sessionPromise) {
    sessionPromise = (async () => {
      const ort = (await import(/* webpackIgnore: true */ /* turbopackIgnore: true */ ORT_URL)) as Ort;
      ort.env.wasm.numThreads = 1;
      const session = await ort.InferenceSession.create(MODEL_URL, { executionProviders: ["wasm"] });
      return { ort, session };
    })().catch((e) => {
      sessionPromise = null;
      throw e;
    });
  }
  return sessionPromise;
}

function canvas(w: number, h: number) {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  const ctx = c.getContext("2d", { willReadFrequently: true });
  if (!ctx) throw new ImageDecodeError();
  return { c, ctx };
}

function toBlob(c: HTMLCanvasElement, type: string, quality?: number) {
  return new Promise<Blob | null>((resolve) => c.toBlob(resolve, type, quality));
}

function drawHanger(ctx: CanvasRenderingContext2D, l: ReturnType<typeof hangerLayout>, part: "bar" | "hook") {
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  if (part === "bar") {
    ctx.strokeStyle = "#b98d5f";
    ctx.lineWidth = l.stroke * 1.6;
    ctx.beginPath();
    ctx.moveTo(l.cx - l.barHalf, l.barY);
    ctx.lineTo(l.cx, l.apexY);
    ctx.lineTo(l.cx + l.barHalf, l.barY);
    ctx.stroke();
    return;
  }
  const grad = ctx.createLinearGradient(l.cx - l.hookR, 0, l.cx + l.hookR, 0);
  grad.addColorStop(0, "#8d8d8d");
  grad.addColorStop(0.5, "#d9d9d9");
  grad.addColorStop(1, "#7a7a7a");
  ctx.strokeStyle = grad;
  ctx.lineWidth = Math.max(2, l.stroke * 0.7);
  ctx.beginPath();
  ctx.moveTo(l.cx, l.apexY);
  ctx.lineTo(l.cx, l.hookTop + l.hookR * 2);
  ctx.arc(l.cx - l.hookR, l.hookTop + l.hookR, l.hookR, 0, Math.PI * 1.25, true);
  ctx.stroke();
}

export async function makeHangerCutout(source: Blob, { hanger = true }: { hanger?: boolean } = {}): Promise<Blob> {
  let bitmap: ImageBitmap;
  try {
    bitmap = await createImageBitmap(source);
  } catch {
    throw new ImageDecodeError();
  }
  const scale = Math.min(1, WORK_MAX / Math.max(bitmap.width, bitmap.height));
  const w = Math.round(bitmap.width * scale);
  const h = Math.round(bitmap.height * scale);
  const photo = canvas(w, h);
  photo.ctx.drawImage(bitmap, 0, 0, w, h);
  const small = canvas(INPUT, INPUT);
  small.ctx.drawImage(bitmap, 0, 0, INPUT, INPUT);
  bitmap.close?.();

  const { ort, session } = await loadSession();
  const input = new ort.Tensor("float32", toInputTensor(small.ctx.getImageData(0, 0, INPUT, INPUT).data, INPUT), [
    1,
    3,
    INPUT,
    INPUT,
  ]);
  const result = await session.run({ [session.inputNames[0]]: input });
  const mask = normalizeMask(result[session.outputNames[0]].data as Float32Array);

  const maskSmall = canvas(INPUT, INPUT);
  const mImg = maskSmall.ctx.createImageData(INPUT, INPUT);
  for (let i = 0; i < mask.length; i++) {
    mImg.data[i * 4 + 3] = Math.round(mask[i] * 255);
  }
  maskSmall.ctx.putImageData(mImg, 0, 0);
  const maskBig = canvas(w, h);
  maskBig.ctx.imageSmoothingQuality = "high";
  maskBig.ctx.drawImage(maskSmall.c, 0, 0, w, h);
  const m = maskBig.ctx.getImageData(0, 0, w, h).data;

  const img = photo.ctx.getImageData(0, 0, w, h);
  const alpha = new Uint8ClampedArray(w * h);
  for (let i = 0; i < w * h; i++) {
    const a = Math.min(1, Math.max(0, (m[i * 4 + 3] / 255 - 0.2) / 0.55));
    alpha[i] = Math.round(a * 255);
    img.data[i * 4 + 3] = alpha[i];
  }
  const box = alphaBBox(alpha, w, h);
  if (!box) throw new Error("Rasmda abaya topilmadi");
  photo.ctx.putImageData(img, 0, 0);

  const cw = box.x1 - box.x0 + 1;
  const ch = box.y1 - box.y0 + 1;
  const cropAlpha = new Uint8ClampedArray(cw * ch);
  for (let y = 0; y < ch; y++) for (let x = 0; x < cw; x++) cropAlpha[y * cw + x] = alpha[(y + box.y0) * w + x + box.x0];
  let out: ReturnType<typeof canvas>;
  if (hanger) {
    const span = shoulderSpan(cropAlpha, cw, ch);
    const layout = hangerLayout({ width: cw, height: ch, left: span.left, right: span.right });
    out = canvas(layout.canvasWidth, layout.canvasHeight);
    drawHanger(out.ctx, layout, "bar");
    out.ctx.drawImage(photo.c, box.x0, box.y0, cw, ch, 0, layout.padTop, cw, ch);
    drawHanger(out.ctx, layout, "hook");
  } else {
    out = canvas(cw, ch);
    out.ctx.drawImage(photo.c, box.x0, box.y0, cw, ch, 0, 0, cw, ch);
  }

  const fit = Math.min(1, OUT_MAX_HEIGHT / out.c.height);
  const final = fit < 1 ? canvas(Math.round(out.c.width * fit), Math.round(out.c.height * fit)) : out;
  if (fit < 1) final.ctx.drawImage(out.c, 0, 0, final.c.width, final.c.height);

  const webp = await toBlob(final.c, "image/webp", 0.88);
  if (webp && webp.type === "image/webp") return webp;
  const png = await toBlob(final.c, "image/png");
  if (!png) throw new ImageDecodeError();
  return png;
}

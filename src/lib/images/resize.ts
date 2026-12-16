export class ImageDecodeError extends Error {
  constructor() {
    super("Bu rasmni ochib bo'lmadi. JPG yoki PNG yuklang.");
    this.name = "ImageDecodeError";
  }
}

export const MAX_UPLOAD_BYTES = 25 * 1024 * 1024;

export function targetSize(width: number, height: number, maxSide: number) {
  const scale = Math.min(1, maxSide / Math.max(width, height));
  return { width: Math.round(width * scale), height: Math.round(height * scale) };
}

export async function resizeImage(file: File, maxSide: number, quality = 0.85): Promise<Blob> {
  if (file.size > MAX_UPLOAD_BYTES) throw new Error("Rasm juda katta (25 MB dan oshmasin)");
  let bitmap: ImageBitmap;
  try {
    bitmap = await createImageBitmap(file);
  } catch {
    throw new ImageDecodeError();
  }
  const { width, height } = targetSize(bitmap.width, bitmap.height, maxSide);
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new ImageDecodeError();
  ctx.drawImage(bitmap, 0, 0, width, height);
  bitmap.close?.();
  const encode = (type: string) => new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, type, quality));
  let blob = await encode("image/webp");
  if (!blob || blob.type !== "image/webp") blob = await encode("image/jpeg");
  if (!blob) throw new ImageDecodeError();
  return blob;
}

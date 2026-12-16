const ENDPOINT = "https://generativelanguage.googleapis.com/v1beta/interactions";
const API_REVISION = "2026-05-20";
export const DEFAULT_IMAGE_MODEL = "gemini-nano-banana-3";

const PROMPT_WITH_MODEL = `You are a product photographer for an online abaya shop.
Image 1 is a phone photo of the abaya being sold. It may be tilted, cropped, wrinkled or shot in a room.
Image 2 is the shop's model photo. Copy ONLY its presentation from image 2: the abaya hangs on a hanger, seen straight from the front, full length and centred, on the same plain light background with the same soft studio light and framing.
Keep the abaya from image 1 exactly as it is: the same colour, fabric and sheen, every embroidery, bead, stone, lace and trim in the same places, the same sleeves, cuffs, neckline, length and cut. Do not take the cut or decorations of the abaya in image 2. Do not add or remove any decoration.
If part of the abaya is cut off in image 1, complete it plainly so it matches the visible parts.
No people, no mannequin, no text, no logo, no watermark.`;

const PROMPT_ALONE = `You are a product photographer for an online abaya shop.
The image is a phone photo of the abaya being sold. It may be tilted, cropped, wrinkled or shot in a room.
Make a clean shop photo of this exact abaya: hanging on a simple wooden hanger, seen straight from the front, full length and centred, on a plain warm off-white background with soft studio light.
Keep the abaya exactly as it is: the same colour, fabric and sheen, every embroidery, bead, stone, lace and trim in the same places, the same sleeves, cuffs, neckline, length and cut. Do not add or remove any decoration.
If part of the abaya is cut off, complete it plainly so it matches the visible parts.
No people, no mannequin, no text, no logo, no watermark.`;

export class StudioPhotoError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "StudioPhotoError";
  }
}

export type StudioImage = { type: string; bytes: Uint8Array };

type Options = { apiKey: string; model?: string; fetch?: typeof fetch };

type Block = { type?: string; data?: string; mime_type?: string };
type Reply = { steps?: { type?: string; content?: Block[] }[] };

function toBase64(bytes: Uint8Array) {
  return Buffer.from(bytes).toString("base64");
}

function image(img: StudioImage) {
  return { type: "image", mime_type: img.type, data: toBase64(img.bytes) };
}

export async function makeStudioPhoto(
  input: { source: StudioImage; reference?: StudioImage | null },
  { apiKey, model = DEFAULT_IMAGE_MODEL, fetch: doFetch = fetch }: Options,
): Promise<string> {
  const parts = input.reference
    ? [{ type: "text", text: PROMPT_WITH_MODEL }, image(input.source), image(input.reference)]
    : [{ type: "text", text: PROMPT_ALONE }, image(input.source)];

  let res: Response;
  try {
    res = await doFetch(ENDPOINT, {
      method: "POST",
      headers: { "x-goog-api-key": apiKey, "Content-Type": "application/json", "Api-Revision": API_REVISION },
      body: JSON.stringify({
        model,
        input: parts,
        response_format: { type: "image", mime_type: "image/jpeg", aspect_ratio: "3:4", image_size: "2K" },
      }),
    });
  } catch {
    throw new StudioPhotoError("AI xizmatiga ulanib bo'lmadi. Internetni tekshiring.");
  }

  if (res.status === 401 || res.status === 403) throw new StudioPhotoError("AI kaliti noto'g'ri yoki faol emas");
  if (res.status === 429) throw new StudioPhotoError("AI band yoki limit tugadi. Birozdan keyin urinib ko'ring.");
  if (!res.ok) {
    console.error("studio photo failed", res.status, await res.text().catch(() => ""));
    throw new StudioPhotoError("AI rasm yarata olmadi. Qayta urinib ko'ring.");
  }

  const reply = (await res.json().catch(() => ({}))) as Reply;
  for (const step of reply.steps ?? []) {
    if (step.type !== "model_output") continue;
    const img = step.content?.find((b) => b.type === "image" && b.data);
    if (img?.data) return `data:${img.mime_type ?? "image/jpeg"};base64,${img.data}`;
  }
  throw new StudioPhotoError("AI rasm qaytarmadi. Boshqa rasm bilan urinib ko'ring.");
}

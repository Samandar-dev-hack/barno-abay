"use server";

import { revalidatePath } from "next/cache";
import type { ImageRef, ProductInput } from "@/lib/domain/types";
import { fieldErrors, productInputSchema } from "@/lib/domain/validation";
import { requireAdmin } from "@/lib/auth/current-admin";
import { getStore } from "@/lib/store";
import type { SaveResult } from "@/components/admin/ProductForm";
import { DEFAULT_IMAGE_MODEL, makeStudioPhoto, StudioPhotoError, type StudioImage } from "@/lib/ai/studio-photo";

const ALLOWED = new Set(["image/webp", "image/png", "image/jpeg"]);
const MAX_BYTES = 6 * 1024 * 1024;

function refreshShop(slug?: string) {
  revalidatePath("/");
  revalidatePath("/katalog");
  if (slug) revalidatePath(`/abaya/${slug}`);
}

export async function uploadImageAction(form: FormData): Promise<ImageRef> {
  await requireAdmin();
  const store = getStore();
  const put = async (key: string) => {
    const f = form.get(key);
    if (!(f instanceof File) || !ALLOWED.has(f.type) || f.size === 0 || f.size > MAX_BYTES) {
      throw new Error("Rasm formati yoki hajmi noto'g'ri");
    }
    return store.uploadImage({ name: f.name, type: f.type, bytes: new Uint8Array(await f.arrayBuffer()) });
  };
  const url = await put("full");
  const thumbUrl = await put("thumb");
  return { url, thumbUrl };
}

export async function uploadRailImageAction(form: FormData): Promise<string> {
  await requireAdmin();
  const f = form.get("file");
  if (!(f instanceof File) || !new Set(["image/webp", "image/png"]).has(f.type) || f.size === 0 || f.size > MAX_BYTES) {
    throw new Error("Rels rasmi formati yoki hajmi noto'g'ri");
  }
  return getStore().uploadImage({ name: f.name, type: f.type, bytes: new Uint8Array(await f.arrayBuffer()) });
}

export type StudioPhotoResult = { ok: true; image: string } | { ok: false; error: string };

async function studioFile(form: FormData, key: string): Promise<StudioImage | null> {
  const f = form.get(key);
  if (!(f instanceof File)) return null;
  if (!ALLOWED.has(f.type) || f.size === 0 || f.size > MAX_BYTES) throw new StudioPhotoError("Rasm formati yoki hajmi noto'g'ri");
  return { type: f.type, bytes: new Uint8Array(await f.arrayBuffer()) };
}

export async function studioPhotoAction(form: FormData): Promise<StudioPhotoResult> {
  await requireAdmin();
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) return { ok: false, error: "AI sozlanmagan: serverga GEMINI_API_KEY qo'shilishi kerak" };
  try {
    const source = await studioFile(form, "source");
    if (!source) return { ok: false, error: "Rasm topilmadi" };
    const reference = await studioFile(form, "reference");
    const image = await makeStudioPhoto(
      { source, reference },
      { apiKey, model: process.env.GEMINI_IMAGE_MODEL || DEFAULT_IMAGE_MODEL },
    );
    return { ok: true, image };
  } catch (e) {
    if (e instanceof StudioPhotoError) return { ok: false, error: e.message };
    console.error("studio photo action failed", e);
    return { ok: false, error: "AI rasm yarata olmadi. Qayta urinib ko'ring." };
  }
}

export async function saveProductAction(input: ProductInput, id?: string): Promise<SaveResult> {
  await requireAdmin();
  const parsed = productInputSchema.safeParse(input);
  if (!parsed.success) return { ok: false, fieldErrors: fieldErrors(parsed.error.issues) };
  const store = getStore();
  if (id && !(await store.getProduct(id))) return { ok: false, fieldErrors: { form: "Bu abaya topilmadi" } };
  const saved = await store.saveProduct(parsed.data as ProductInput, id);
  refreshShop(saved.slug);
  return { ok: true, id: saved.id };
}

export async function deleteProductAction(id: string): Promise<void> {
  await requireAdmin();
  const store = getStore();
  const p = await store.getProduct(id);
  await store.deleteProduct(id);
  refreshShop(p?.slug);
}

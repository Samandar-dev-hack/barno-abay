"use server";

import { revalidatePath } from "next/cache";
import type { ImageRef, ProductInput } from "@/lib/domain/types";
import { fieldErrors, productInputSchema } from "@/lib/domain/validation";
import { requireAdmin } from "@/lib/auth/current-admin";
import { getStore } from "@/lib/store";
import type { SaveResult } from "@/components/admin/ProductForm";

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

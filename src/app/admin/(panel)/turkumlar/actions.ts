"use server";

import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/auth/current-admin";
import { getStore } from "@/lib/store";

function refresh() {
  revalidatePath("/");
  revalidatePath("/katalog");
  revalidatePath("/admin/turkumlar");
}

export async function saveCategoryAction(c: { id?: string; name: string }): Promise<{ ok: true } | { ok: false; error: string }> {
  await requireAdmin();
  const name = c.name.trim();
  if (!name) return { ok: false, error: "Nomini yozing" };
  if (name.length > 40) return { ok: false, error: "Nom juda uzun" };
  const store = getStore();
  const list = await store.listCategories();
  const existing = c.id ? list.find((x) => x.id === c.id) : undefined;
  const sort = existing ? existing.sort : list.reduce((m, x) => Math.max(m, x.sort), 0) + 1;
  await store.saveCategory({ id: existing?.id, name, sort });
  refresh();
  return { ok: true };
}

export async function deleteCategoryAction(id: string): Promise<void> {
  await requireAdmin();
  await getStore().deleteCategory(id);
  refresh();
}

export async function moveCategoryAction(id: string, dir: -1 | 1): Promise<void> {
  await requireAdmin();
  const store = getStore();
  const list = await store.listCategories();
  const i = list.findIndex((c) => c.id === id);
  const j = i + dir;
  if (i === -1 || j < 0 || j >= list.length) return;
  const reordered = [...list];
  [reordered[i], reordered[j]] = [reordered[j], reordered[i]];
  for (const [n, c] of reordered.entries()) {
    if (c.sort !== n + 1) await store.saveCategory({ id: c.id, name: c.name, sort: n + 1 });
  }
  refresh();
}

"use server";

import { revalidatePath } from "next/cache";
import type { Region } from "@/lib/domain/types";
import { requireAdmin } from "@/lib/auth/current-admin";
import { getStore } from "@/lib/store";

export async function saveRegionsAction(regions: Region[]): Promise<{ ok: true } | { ok: false; error: string }> {
  await requireAdmin();
  const bad = regions.some((r) => !Number.isInteger(r.deliveryFee) || r.deliveryFee < 0 || r.deliveryFee > 10_000_000);
  if (bad) return { ok: false, error: "Narx noto'g'ri" };
  await getStore().saveRegions(regions.map((r) => ({ id: r.id, name: r.name.trim(), deliveryFee: r.deliveryFee, sort: r.sort })));
  revalidatePath("/savat");
  return { ok: true };
}

"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { ORDER_STATUSES, type Order, type OrderStatus } from "@/lib/domain/types";
import { requireAdmin } from "@/lib/auth/current-admin";
import { getStore } from "@/lib/store";

const patchSchema = z.object({
  status: z.enum(ORDER_STATUSES as [OrderStatus, ...OrderStatus[]]).optional(),
  adminNote: z.string().max(1000).optional(),
});

export async function updateOrderAction(id: string, patch: { status?: OrderStatus; adminNote?: string }): Promise<Order> {
  await requireAdmin();
  const p = patchSchema.parse(patch);
  const order = await getStore().updateOrder(id, p);
  revalidatePath("/admin/buyurtmalar");
  return order;
}

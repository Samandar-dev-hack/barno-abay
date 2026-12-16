import { mkdtemp } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { createJsonStore } from "@/lib/store/json-store";
import type { ShopStore } from "@/lib/store/types";
import { orderDraft, productInput } from "../lib/store/contract";

const state: { store: ShopStore | null; admin: boolean } = { store: null, admin: true };

vi.mock("@/lib/store", () => ({ getStore: () => state.store }));
vi.mock("@/lib/auth/current-admin", () => ({
  requireAdmin: async () => {
    if (!state.admin) throw new Error("NEXT_REDIRECT");
    return { adminId: "a1" };
  },
}));
vi.mock("next/cache", () => ({ revalidatePath: vi.fn() }));

const { saveRegionsAction } = await import("@/app/admin/(panel)/yetkazish/actions");
const { deleteCategoryAction, saveCategoryAction, moveCategoryAction } = await import("@/app/admin/(panel)/turkumlar/actions");
const { updateOrderAction } = await import("@/app/admin/(panel)/buyurtmalar/actions");

beforeEach(async () => {
  const dir = await mkdtemp(path.join(tmpdir(), "barno-admin-"));
  state.store = createJsonStore(path.join(dir, "db.json"), path.join(dir, "up"), "/uploads");
  state.admin = true;
});

describe("admin actions", () => {
  it("saveRegionsAction rejects a negative or fractional fee", async () => {
    const base = { id: "r1", name: "Samarqand", sort: 1 };
    expect(await saveRegionsAction([{ ...base, deliveryFee: -5 }])).toEqual({ ok: false, error: "Narx noto'g'ri" });
    expect(await saveRegionsAction([{ ...base, deliveryFee: 1.5 }])).toEqual({ ok: false, error: "Narx noto'g'ri" });
    expect(await saveRegionsAction([{ ...base, deliveryFee: 40000 }])).toEqual({ ok: true });
    expect((await state.store!.listRegions())[0].deliveryFee).toBe(40000);
  });

  it("deleteCategoryAction keeps the products in the shop", async () => {
    const cat = await state.store!.saveCategory({ name: "Dubay", sort: 1 });
    const p = await state.store!.saveProduct(productInput({ categoryId: cat.id }));
    await deleteCategoryAction(cat.id);
    expect((await state.store!.getProduct(p.id))?.categoryId).toBeNull();
  });

  it("saveCategoryAction refuses an empty name and adds at the end", async () => {
    expect(await saveCategoryAction({ name: "  " })).toEqual({ ok: false, error: "Nomini yozing" });
    await saveCategoryAction({ name: "Kundalik" });
    await saveCategoryAction({ name: "Dubay" });
    expect((await state.store!.listCategories()).map((c) => [c.name, c.sort])).toEqual([
      ["Kundalik", 1],
      ["Dubay", 2],
    ]);
  });

  it("moveCategoryAction swaps neighbours", async () => {
    await saveCategoryAction({ name: "A" });
    const b = await state.store!.saveCategory({ name: "B", sort: 2 });
    await moveCategoryAction(b.id, -1);
    expect((await state.store!.listCategories()).map((c) => c.name)).toEqual(["B", "A"]);
  });

  it("updateOrderAction changes status and note", async () => {
    const o = await state.store!.createOrder(orderDraft());
    const u = await updateOrderAction(o.id, { status: "confirmed", adminNote: "Ertaga yuboramiz" });
    expect(u).toMatchObject({ status: "confirmed", adminNote: "Ertaga yuboramiz" });
  });

  it("updateOrderAction refuses an unknown status", async () => {
    const o = await state.store!.createOrder(orderDraft());
    await expect(updateOrderAction(o.id, { status: "lost" as never })).rejects.toThrow();
  });

  it("actions stop without an admin session", async () => {
    state.admin = false;
    const o = await state.store!.createOrder(orderDraft());
    await expect(updateOrderAction(o.id, { status: "done" })).rejects.toThrow("NEXT_REDIRECT");
    expect((await state.store!.getOrder(o.id))?.status).toBe("new");
  });
});

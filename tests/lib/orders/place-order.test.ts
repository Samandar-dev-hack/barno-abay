import { mkdtemp } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { Order } from "@/lib/domain/types";
import { placeOrder } from "@/lib/orders/place-order";
import { createJsonStore } from "@/lib/store/json-store";
import type { ShopStore } from "@/lib/store/types";
import { productInput } from "../store/contract";

let store: ShopStore;
let productId: string;
let colorId: string;
const notify = vi.fn(async (o: Order) => {
  void o;
});

beforeEach(async () => {
  const dir = await mkdtemp(path.join(tmpdir(), "barno-order-"));
  store = createJsonStore(path.join(dir, "db.json"), path.join(dir, "up"), "/uploads");
  await store.saveRegions([{ id: "r12", name: "Samarqand", deliveryFee: 35000, sort: 12 }]);
  const p = await store.saveProduct(productInput());
  productId = p.id;
  colorId = p.colors[0].id;
  vi.useFakeTimers({ now: new Date("2026-12-16T10:00:00.000Z"), toFake: ["Date"] });
  notify.mockReset();
});

afterEach(() => {
  vi.useRealTimers();
});

function input(over: Record<string, unknown> = {}) {
  return {
    customerName: "Malika",
    phone: "90 123 45 67",
    regionId: "r12",
    address: "Registon ko'chasi 5",
    note: "",
    website: "",
    orderKey: `key-${Math.random()}`,
    lines: [{ productId, colorId, size: "M", qty: 1 }],
    ...over,
  };
}

const deps = () => ({ store, notify, now: () => new Date() });

describe("placeOrder", () => {
  it("creates B-1001 with server prices and notifies once", async () => {
    const r = await placeOrder(input(), deps());
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect(r.order).toMatchObject({ number: "B-1001", phone: "+998901234567", regionName: "Samarqand", total: 485000 });
    expect(notify).toHaveBeenCalledTimes(1);
  });

  it("returns field errors for a bad phone", async () => {
    const r = await placeOrder(input({ phone: "123" }), deps());
    expect(r).toMatchObject({ ok: false, error: "invalid", fieldErrors: { phone: "Telefon raqami noto'g'ri" } });
  });

  it("rejects an unknown region", async () => {
    const r = await placeOrder(input({ regionId: "nope" }), deps());
    expect(r).toMatchObject({ ok: false, error: "invalid", fieldErrors: { regionId: "Viloyatni tanlang" } });
  });

  it("limits a phone to three orders in ten minutes", async () => {
    for (let i = 0; i < 3; i++) expect((await placeOrder(input(), deps())).ok).toBe(true);
    expect(await placeOrder(input(), deps())).toEqual({ ok: false, error: "too_many" });
    vi.setSystemTime(new Date("2026-12-16T10:11:00.000Z"));
    expect((await placeOrder(input(), deps())).ok).toBe(true);
  });

  it("same orderKey returns the same order", async () => {
    const first = await placeOrder(input({ orderKey: "tap" }), deps());
    const second = await placeOrder(input({ orderKey: "tap" }), deps());
    expect(first.ok && second.ok && first.order.number === second.order.number).toBe(true);
    expect(notify).toHaveBeenCalledTimes(1);
    expect(await store.listOrders()).toHaveLength(1);
  });

  it("parallel taps with one orderKey create one order", async () => {
    const [a, b] = await Promise.all([
      placeOrder(input({ orderKey: "race" }), deps()),
      placeOrder(input({ orderKey: "race" }), deps()),
    ]);
    expect(a.ok && b.ok && a.order.id === b.order.id).toBe(true);
    expect(await store.listOrders()).toHaveLength(1);
    expect(notify).toHaveBeenCalledTimes(1);
  });

  it("still succeeds when the notice fails", async () => {
    notify.mockRejectedValueOnce(new Error("telegram down"));
    const spy = vi.spyOn(console, "error").mockImplementation(() => {});
    const r = await placeOrder(input(), deps());
    expect(r.ok).toBe(true);
    spy.mockRestore();
  });

  it("drops honeypot submissions without an order", async () => {
    const r = await placeOrder(input({ website: "http://spam" }), deps());
    expect(r).toEqual({ ok: false, error: "invalid", fieldErrors: {} });
    expect(await store.listOrders()).toHaveLength(0);
  });

  it("reports sold-out lines without creating an order", async () => {
    const p = (await store.getProduct(productId))!;
    await store.saveProduct({ ...p, stock: p.stock.map((s) => ({ ...s, inStock: false })) }, p.id);
    const r = await placeOrder(input(), deps());
    expect(r).toEqual({ ok: false, error: "unavailable", problems: [{ index: 0, reason: "out_of_stock" }] });
    expect(await store.listOrders()).toHaveLength(0);
  });
});

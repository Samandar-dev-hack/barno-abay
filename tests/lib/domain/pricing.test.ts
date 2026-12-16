import { describe, expect, it } from "vitest";
import { computeOrder } from "@/lib/domain/pricing";
import type { Product } from "@/lib/domain/types";
import { makeProduct } from "../../fixtures/product";

const region = { id: "r12", name: "Samarqand", deliveryFee: 35000, sort: 12 };
const a = makeProduct();
const b = makeProduct({ id: "p2", slug: "kimono", name: "Krep kimono abaya", price: 380000 });
const products = new Map<string, Product>([
  [a.id, a],
  [b.id, b],
]);

describe("computeOrder", () => {
  it("prices lines from the products and adds delivery", () => {
    const r = computeOrder(
      [
        { productId: "p1", colorId: "c1", size: "M", qty: 1 },
        { productId: "p2", colorId: "c2", size: "S", qty: 2 },
      ],
      products,
      region,
    );
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect(r.itemsTotal).toBe(1210000);
    expect(r.deliveryFee).toBe(35000);
    expect(r.total).toBe(1245000);
    expect(r.items[1]).toEqual({
      productId: "p2",
      colorId: "c2",
      name: "Krep kimono abaya",
      colorName: "Bej",
      size: "S",
      price: 380000,
      qty: 2,
      thumbUrl: "/b1t.webp",
    });
  });

  it("ignores any price sent with the cart", () => {
    const line = { productId: "p1", colorId: "c1", size: "M", qty: 1, price: 1 } as never;
    const r = computeOrder([line], products, region);
    expect(r.ok && r.itemsTotal).toBe(450000);
  });

  it("free delivery region costs nothing", () => {
    const r = computeOrder([{ productId: "p1", colorId: "c1", size: "M", qty: 1 }], products, { ...region, deliveryFee: 0 });
    expect(r.ok && r.total).toBe(450000);
  });

  it("refuses a line whose price changed since the customer saw it", () => {
    const r = computeOrder([{ productId: "p1", colorId: "c1", size: "M", qty: 1, seenPrice: 420000 }], products, region);
    expect(r).toEqual({ ok: false, problems: [{ index: 0, reason: "price_changed", price: 450000 }] });
    const ok = computeOrder([{ productId: "p1", colorId: "c1", size: "M", qty: 1, seenPrice: 450000 }], products, region);
    expect(ok.ok).toBe(true);
  });

  it("rejects stale cart lines", () => {
    const hidden = makeProduct({ id: "p3", isVisible: false });
    const map = new Map(products).set("p3", hidden);
    const r = computeOrder(
      [
        { productId: "p1", colorId: "c1", size: "M", qty: 1 },
        { productId: "p3", colorId: "c1", size: "M", qty: 1 },
        { productId: "gone", colorId: "c1", size: "M", qty: 1 },
        { productId: "p1", colorId: "c1", size: "XXL", qty: 1 },
        { productId: "p1", colorId: "c9", size: "M", qty: 1 },
        { productId: "p1", colorId: "c1", size: "S", qty: 1 },
      ],
      map,
      region,
    );
    expect(r).toEqual({
      ok: false,
      problems: [
        { index: 1, reason: "hidden" },
        { index: 2, reason: "not_found" },
        { index: 3, reason: "bad_option" },
        { index: 4, reason: "bad_option" },
        { index: 5, reason: "out_of_stock" },
      ],
    });
  });
});

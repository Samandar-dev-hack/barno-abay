import { describe, expect, it } from "vitest";
import { colorAvailable, fullStockGrid, isInStock, mainImage, productAvailable } from "@/lib/domain/stock";
import { makeProduct } from "../../fixtures/product";

const p = makeProduct();

describe("stock rules", () => {
  it("reads a single colour × size cell", () => {
    expect(isInStock(p, "c1", "S")).toBe(false);
    expect(isInStock(p, "c1", "M")).toBe(true);
    expect(isInStock(p, "c1", "XL")).toBe(false);
    expect(isInStock(p, "nope", "M")).toBe(false);
  });

  it("a colour is available while any size is in stock", () => {
    expect(colorAvailable(p, "c1")).toBe(true);
    const c1Gone = makeProduct({ stock: p.stock.map((s) => (s.colorId === "c1" ? { ...s, inStock: false } : s)) });
    expect(colorAvailable(c1Gone, "c1")).toBe(false);
    expect(productAvailable(c1Gone)).toBe(true);
  });

  it("a product with every cell sold out is not available", () => {
    expect(productAvailable(makeProduct({ stock: p.stock.map((s) => ({ ...s, inStock: false })) }))).toBe(false);
  });

  it("main image is the first image of the first colour", () => {
    expect(mainImage(p)?.url).toBe("/q1.webp");
    expect(mainImage(makeProduct({ colors: [] }))).toBeNull();
  });

  it("fullStockGrid keeps old flags and defaults new cells to in stock", () => {
    expect(fullStockGrid([{ id: "c1" }, { id: "c3" }], ["S", "L"], p.stock)).toEqual([
      { colorId: "c1", size: "S", inStock: false },
      { colorId: "c1", size: "L", inStock: true },
      { colorId: "c3", size: "S", inStock: true },
      { colorId: "c3", size: "L", inStock: true },
    ]);
  });
});

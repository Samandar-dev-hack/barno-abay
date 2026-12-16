import { describe, expect, it } from "vitest";
import { cartReducer, parseCart } from "@/lib/domain/cart";

const line = { productId: "p1", colorId: "c1", size: "M", qty: 1 };

describe("cartReducer", () => {
  it("merges the same product, colour and size", () => {
    const s = cartReducer(cartReducer([], { type: "add", line }), { type: "add", line: { ...line, qty: 2 } });
    expect(s).toEqual([{ ...line, qty: 3 }]);
  });

  it("caps a line at 10", () => {
    expect(cartReducer([{ ...line, qty: 9 }], { type: "add", line: { ...line, qty: 5 } })).toEqual([{ ...line, qty: 10 }]);
    expect(cartReducer([line], { type: "setQty", index: 0, qty: 40 })).toEqual([{ ...line, qty: 10 }]);
  });

  it("a different size is a new line", () => {
    expect(cartReducer([line], { type: "add", line: { ...line, size: "L" } })).toHaveLength(2);
  });

  it("setQty 0 and remove drop the line, clear empties", () => {
    expect(cartReducer([line], { type: "setQty", index: 0, qty: 0 })).toEqual([]);
    expect(cartReducer([line, { ...line, size: "L" }], { type: "remove", index: 0 })).toEqual([{ ...line, size: "L" }]);
    expect(cartReducer([line], { type: "clear" })).toEqual([]);
  });
});

describe("parseCart", () => {
  it("reads saved lines and ignores garbage", () => {
    expect(parseCart(JSON.stringify([line]))).toEqual([line]);
    expect(parseCart("not json")).toEqual([]);
    expect(parseCart(null)).toEqual([]);
    expect(parseCart(JSON.stringify([{ productId: 1 }, line]))).toEqual([line]);
  });
});

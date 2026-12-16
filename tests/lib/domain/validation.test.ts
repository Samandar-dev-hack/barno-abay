import { describe, expect, it } from "vitest";
import { checkoutSchema, productInputSchema } from "@/lib/domain/validation";
import { makeProduct } from "../../fixtures/product";

const checkout = {
  customerName: "Malika",
  phone: "90 123 45 67",
  regionId: "r1",
  address: "Registon ko'chasi 5",
  note: "",
  website: "",
  orderKey: "k1",
  lines: [{ productId: "p1", colorId: "c1", size: "M", qty: 1 }],
};

function firstMessage(r: { success: boolean; error?: { issues: { message: string; path: PropertyKey[] }[] } }, path: string) {
  return r.error?.issues.find((i) => i.path.join(".") === path)?.message;
}

describe("checkoutSchema", () => {
  it("accepts a valid order and normalises the phone", () => {
    const r = checkoutSchema.safeParse(checkout);
    expect(r.success).toBe(true);
    expect(r.data?.phone).toBe("+998901234567");
  });

  it("rejects a short phone with an Uzbek message", () => {
    const r = checkoutSchema.safeParse({ ...checkout, phone: "123" });
    expect(firstMessage(r, "phone")).toBe("Telefon raqami noto'g'ri");
  });

  it("rejects an empty cart and too many pieces", () => {
    expect(checkoutSchema.safeParse({ ...checkout, lines: [] }).success).toBe(false);
    expect(checkoutSchema.safeParse({ ...checkout, lines: [{ ...checkout.lines[0], qty: 11 }] }).success).toBe(false);
  });

  it("asks for a name and a fuller address", () => {
    const r = checkoutSchema.safeParse({ ...checkout, customerName: "M", address: "uy" });
    expect(firstMessage(r, "customerName")).toBe("Ismingizni yozing");
    expect(firstMessage(r, "address")).toBe("Manzilni to'liqroq yozing");
  });
});

function productInput() {
  const { id, slug, createdAt, ...rest } = makeProduct();
  void id;
  void slug;
  void createdAt;
  return rest;
}

describe("productInputSchema", () => {
  it("accepts a normal product", () => {
    expect(productInputSchema.safeParse(productInput()).success).toBe(true);
  });

  it("rejects an old price that is not above the price", () => {
    const r = productInputSchema.safeParse({ ...productInput(), oldPrice: 300000 });
    expect(firstMessage(r, "oldPrice")).toBe("Eski narx yangi narxdan katta bo'lishi kerak");
  });

  it("requires at least one photo for every colour", () => {
    const input = productInput();
    input.colors[1] = { ...input.colors[1], images: [] };
    const r = productInputSchema.safeParse(input);
    expect(r.error?.issues.map((i) => i.message)).toContain("Har rangga kamida bitta rasm");
  });

  it("requires a colour and a size", () => {
    const r = productInputSchema.safeParse({ ...productInput(), colors: [], sizes: [] });
    const messages = r.error?.issues.map((i) => i.message);
    expect(messages).toContain("Kamida bitta rang qo'shing");
    expect(messages).toContain("Kamida bitta razmer qo'shing");
  });

  it("rejects a non-integer or tiny price", () => {
    expect(productInputSchema.safeParse({ ...productInput(), price: 450000.5 }).success).toBe(false);
    expect(productInputSchema.safeParse({ ...productInput(), price: 500 }).success).toBe(false);
  });
});

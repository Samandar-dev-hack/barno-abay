import type { Product } from "@/lib/domain/types";

export function makeProduct(over: Partial<Product> = {}): Product {
  return {
    id: "p1",
    slug: "qora-dubay-abaya",
    name: "Qora Dubay abaya",
    description: "Yengil krep mato",
    nameRu: null,
    descriptionRu: null,
    price: 450000,
    oldPrice: null,
    categoryId: "cat1",
    sizes: ["S", "M"],
    colors: [
      { id: "c1", name: "Qora", hex: "#1C1A19", images: [{ url: "/q1.webp", thumbUrl: "/q1t.webp" }] },
      { id: "c2", name: "Bej", hex: "#D9C7AE", images: [{ url: "/b1.webp", thumbUrl: "/b1t.webp" }] },
    ],
    stock: [
      { colorId: "c1", size: "S", inStock: false },
      { colorId: "c1", size: "M", inStock: true },
      { colorId: "c2", size: "S", inStock: true },
      { colorId: "c2", size: "M", inStock: true },
    ],
    onRail: true,
    railImage: null,
    isVisible: true,
    sort: 0,
    createdAt: "2026-12-16T10:00:00.000Z",
    ...over,
  };
}

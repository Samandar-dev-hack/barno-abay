import { describe, expect, it } from "vitest";
import type { OrderDraft, ProductInput } from "@/lib/domain/types";
import { OrderKeyTakenError, type ShopStore } from "@/lib/store/types";

export function productInput(over: Partial<ProductInput> = {}): ProductInput {
  return {
    name: "Qora Dubay abaya",
    description: "Krep mato",
    nameRu: null,
    descriptionRu: null,
    price: 450000,
    oldPrice: null,
    categoryId: null,
    sizes: ["S", "M", "L"],
    colors: [
      { name: "Qora", hex: "#1C1A19", images: [{ url: "/q.webp", thumbUrl: "/qt.webp" }] },
      { name: "Bej", hex: "#D9C7AE", images: [{ url: "/b.webp", thumbUrl: "/bt.webp" }] },
    ],
    stock: [],
    onRail: false,
    railImage: null,
    isVisible: true,
    sort: 0,
    ...over,
  };
}

export function orderDraft(over: Partial<OrderDraft> = {}): OrderDraft {
  return {
    orderKey: `k-${Math.random()}`,
    customerName: "Malika",
    phone: "+998901234567",
    regionName: "Samarqand",
    deliveryFee: 35000,
    itemsTotal: 450000,
    total: 485000,
    address: "Registon 5",
    note: "",
    items: [],
    ...over,
  };
}

export function runStoreContract(name: string, makeStore: () => Promise<ShopStore>) {
  describe(`${name} store contract`, () => {
    it("saveProduct creates slug and stock grid", async () => {
      const s = await makeStore();
      const p = await s.saveProduct(productInput());
      expect(p.slug).toBe("qora-dubay-abaya");
      expect(p.colors.every((c) => c.id)).toBe(true);
      expect(p.stock).toHaveLength(6);
      expect(p.stock.every((c) => c.inStock)).toBe(true);
      expect(await s.getProductBySlug("qora-dubay-abaya")).toMatchObject({ id: p.id });
    });

    it("duplicate names get suffixed slugs and slugs survive renames", async () => {
      const s = await makeStore();
      const a = await s.saveProduct(productInput());
      const b = await s.saveProduct(productInput());
      expect(b.slug).toBe("qora-dubay-abaya-2");
      const renamed = await s.saveProduct(productInput({ name: "Boshqa nom" }), a.id);
      expect(renamed.slug).toBe("qora-dubay-abaya");
    });

    it("listProducts hides invisible unless asked", async () => {
      const s = await makeStore();
      await s.saveProduct(productInput({ name: "Ko'rinadi" }));
      await s.saveProduct(productInput({ name: "Yashirin", isVisible: false }));
      expect((await s.listProducts()).map((p) => p.name)).toEqual(["Ko'rinadi"]);
      expect(await s.listProducts({ includeHidden: true })).toHaveLength(2);
      expect(await s.getProductBySlug("yashirin")).toBeNull();
      expect(await s.getProductBySlug("yashirin", { includeHidden: true })).not.toBeNull();
    });

    it("listProducts filters by categorySlug and onRail", async () => {
      const s = await makeStore();
      const cat = await s.saveCategory({ name: "Dubay", sort: 1 });
      expect(cat.slug).toBe("dubay");
      await s.saveProduct(productInput({ name: "A", categoryId: cat.id, onRail: true }));
      await s.saveProduct(productInput({ name: "B" }));
      expect((await s.listProducts({ categorySlug: "dubay" })).map((p) => p.name)).toEqual(["A"]);
      expect((await s.listProducts({ onRail: true })).map((p) => p.name)).toEqual(["A"]);
    });

    it("listProducts sorts by sort then newest first", async () => {
      const s = await makeStore();
      await s.saveProduct(productInput({ name: "Eski", sort: 0 }));
      await new Promise((r) => setTimeout(r, 5));
      await s.saveProduct(productInput({ name: "Yangi", sort: 0 }));
      await s.saveProduct(productInput({ name: "Oxirgi", sort: 5 }));
      expect((await s.listProducts()).map((p) => p.name)).toEqual(["Yangi", "Eski", "Oxirgi"]);
    });

    it("editing sizes keeps existing stock flags", async () => {
      const s = await makeStore();
      const p = await s.saveProduct(productInput());
      const c1 = p.colors[0].id;
      const stock = p.stock.map((x) => (x.colorId === c1 && x.size === "S" ? { ...x, inStock: false } : x));
      const saved = await s.saveProduct({ ...productInput(), colors: p.colors, stock, sizes: ["S", "M", "L", "XL"] }, p.id);
      expect(saved.stock.find((x) => x.colorId === c1 && x.size === "S")?.inStock).toBe(false);
      expect(saved.stock.find((x) => x.colorId === c1 && x.size === "XL")?.inStock).toBe(true);
      expect(saved.stock).toHaveLength(8);
    });

    it("createOrder numbers from B-1001", async () => {
      const s = await makeStore();
      const a = await s.createOrder(orderDraft());
      const b = await s.createOrder(orderDraft());
      expect([a.number, b.number]).toEqual(["B-1001", "B-1002"]);
      expect(a.status).toBe("new");
      expect(a.adminNote).toBe("");
      expect(await s.getOrderByNumber("B-1002")).toMatchObject({ id: b.id });
      expect((await s.listOrders()).map((o) => o.number)).toEqual(["B-1002", "B-1001"]);
    });

    it("findOrderByKey and countOrdersByPhoneSince", async () => {
      const s = await makeStore();
      const before = new Date(Date.now() - 1000).toISOString();
      const o = await s.createOrder(orderDraft({ orderKey: "abc" }));
      expect((await s.findOrderByKey("abc"))?.id).toBe(o.id);
      expect(await s.findOrderByKey("zzz")).toBeNull();
      expect(await s.countOrdersByPhoneSince("+998901234567", before)).toBe(1);
      expect(await s.countOrdersByPhoneSince("+998901234567", new Date(Date.now() + 60000).toISOString())).toBe(0);
    });

    it("createOrder refuses a used orderKey", async () => {
      const s = await makeStore();
      await s.createOrder(orderDraft({ orderKey: "same" }));
      await expect(s.createOrder(orderDraft({ orderKey: "same" }))).rejects.toBeInstanceOf(OrderKeyTakenError);
      expect(await s.listOrders()).toHaveLength(1);
    });

    it("deleteProduct keeps order snapshots", async () => {
      const s = await makeStore();
      const p = await s.saveProduct(productInput());
      const o = await s.createOrder(
        orderDraft({
          items: [
            {
              productId: p.id,
              colorId: p.colors[0].id,
              name: p.name,
              colorName: "Qora",
              size: "M",
              price: 450000,
              qty: 1,
              thumbUrl: "/qt.webp",
            },
          ],
        }),
      );
      await s.deleteProduct(p.id);
      expect(await s.getProduct(p.id)).toBeNull();
      const again = await s.getOrder(o.id);
      expect(again?.items[0]).toMatchObject({
        productId: null,
        colorId: null,
        name: "Qora Dubay abaya",
        colorName: "Qora",
        size: "M",
        price: 450000,
      });
    });

    it("updateOrder changes status and adminNote", async () => {
      const s = await makeStore();
      const o = await s.createOrder(orderDraft());
      const u = await s.updateOrder(o.id, { status: "confirmed", adminNote: "M ga almashtirdik" });
      expect(u).toMatchObject({ status: "confirmed", adminNote: "M ga almashtirdik" });
      expect((await s.listOrders({ status: "confirmed" })).map((x) => x.id)).toEqual([o.id]);
    });

    it("deleteCategory keeps its products without a category", async () => {
      const s = await makeStore();
      const cat = await s.saveCategory({ name: "Kundalik", sort: 0 });
      const p = await s.saveProduct(productInput({ categoryId: cat.id }));
      await s.deleteCategory(cat.id);
      expect(await s.listCategories()).toEqual([]);
      expect((await s.getProduct(p.id))?.categoryId).toBeNull();
    });

    it("saveRegions replaces fees", async () => {
      const s = await makeStore();
      await s.saveRegions([{ id: "r1", name: "Samarqand", deliveryFee: 35000, sort: 1 }]);
      await s.saveRegions([{ id: "r1", name: "Samarqand", deliveryFee: 40000, sort: 1 }]);
      expect(await s.listRegions()).toEqual([{ id: "r1", name: "Samarqand", deliveryFee: 40000, sort: 1 }]);
    });

    it("getAdminByEmail is case-insensitive", async () => {
      const s = await makeStore();
      await s.createAdmin("Barno@Example.com", "hash");
      expect((await s.getAdminByEmail("barno@example.COM"))?.passwordHash).toBe("hash");
      expect(await s.getAdminByEmail("x@y.z")).toBeNull();
    });
  });
}

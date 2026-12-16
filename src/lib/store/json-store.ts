import { randomUUID } from "node:crypto";
import { mkdir, readFile, rename, writeFile } from "node:fs/promises";
import path from "node:path";
import type { Admin, Category, Order, Product, Region } from "@/lib/domain/types";

import { buildProduct, extensionFor, sortProducts, uniqueSlug } from "./shared";
import { OrderKeyTakenError, type ShopStore } from "./types";

type Db = {
  categories: Category[];
  regions: Region[];
  products: Product[];
  orders: Order[];
  admins: Admin[];
  nextOrderNumber: number;
};

const emptyDb = (): Db => ({ categories: [], regions: [], products: [], orders: [], admins: [], nextOrderNumber: 1001 });

const queues = new Map<string, Promise<unknown>>();

export function createJsonStore(filePath: string, uploadDir: string, uploadUrlPrefix: string): ShopStore {
  async function load(): Promise<Db> {
    try {
      return { ...emptyDb(), ...(JSON.parse(await readFile(filePath, "utf8")) as Partial<Db>) };
    } catch (e) {
      if ((e as NodeJS.ErrnoException).code === "ENOENT") return emptyDb();
      throw e;
    }
  }

  async function save(db: Db) {
    await mkdir(path.dirname(filePath), { recursive: true });
    const tmp = `${filePath}.${randomUUID()}.tmp`;
    await writeFile(tmp, JSON.stringify(db, null, 2));
    await rename(tmp, filePath);
  }

  function mutate<T>(fn: (db: Db) => T | Promise<T>): Promise<T> {
    const prev = queues.get(filePath) ?? Promise.resolve();
    const next = prev.then(async () => {
      const db = await load();
      const out = await fn(db);
      await save(db);
      return out;
    });
    queues.set(
      filePath,
      next.catch(() => undefined),
    );
    return next;
  }

  const nowIso = () => new Date().toISOString();

  return {
    async listCategories() {
      return [...(await load()).categories].sort((a, b) => a.sort - b.sort);
    },

    saveCategory(c) {
      return mutate((db) => {
        const existing = c.id ? db.categories.find((x) => x.id === c.id) : undefined;
        if (existing) {
          existing.name = c.name;
          existing.sort = c.sort;
          return { ...existing };
        }
        const taken = new Set(db.categories.map((x) => x.slug));
        const cat: Category = { id: randomUUID(), name: c.name, slug: uniqueSlug(c.name, taken, "turkum"), sort: c.sort };
        db.categories.push(cat);
        return cat;
      });
    },

    async deleteCategory(id) {
      await mutate((db) => {
        db.categories = db.categories.filter((c) => c.id !== id);
        for (const p of db.products) if (p.categoryId === id) p.categoryId = null;
      });
    },

    async listRegions() {
      return [...(await load()).regions].sort((a, b) => a.sort - b.sort);
    },

    async saveRegions(regions) {
      await mutate((db) => {
        db.regions = regions.map((r) => ({ ...r }));
      });
    },

    async listProducts(o = {}) {
      const db = await load();
      let list = db.products;
      if (!o.includeHidden) list = list.filter((p) => p.isVisible);
      if (o.onRail) list = list.filter((p) => p.onRail);
      if (o.categorySlug) {
        const cat = db.categories.find((c) => c.slug === o.categorySlug);
        list = cat ? list.filter((p) => p.categoryId === cat.id) : [];
      }
      return sortProducts(list);
    },

    async getProduct(id) {
      return (await load()).products.find((p) => p.id === id) ?? null;
    },

    async getProductBySlug(slug, o = {}) {
      const p = (await load()).products.find((x) => x.slug === slug);
      if (!p || (!p.isVisible && !o.includeHidden)) return null;
      return p;
    },

    saveProduct(input, id) {
      return mutate((db) => {
        const existing = id ? (db.products.find((p) => p.id === id) ?? null) : null;
        const taken = new Set(db.products.map((p) => p.slug));
        const slug = existing?.slug ?? uniqueSlug(input.name, taken);
        const product = buildProduct(input, existing, slug, nowIso());
        if (existing) db.products[db.products.indexOf(existing)] = product;
        else db.products.push(product);
        return product;
      });
    },

    async deleteProduct(id) {
      await mutate((db) => {
        db.products = db.products.filter((p) => p.id !== id);
        for (const o of db.orders)
          for (const i of o.items)
            if (i.productId === id) {
              i.productId = null;
              i.colorId = null;
            }
      });
    },

    async uploadImage(file) {
      await mkdir(uploadDir, { recursive: true });
      const name = `${randomUUID()}.${extensionFor(file.name, file.type)}`;
      await writeFile(path.join(uploadDir, name), file.bytes);
      return `${uploadUrlPrefix}/${name}`;
    },

    createOrder(draft) {
      return mutate((db) => {
        if (db.orders.some((o) => o.orderKey === draft.orderKey)) throw new OrderKeyTakenError(draft.orderKey);
        const order: Order = {
          ...draft,
          id: randomUUID(),
          number: `B-${db.nextOrderNumber}`,
          status: "new",
          adminNote: "",
          createdAt: nowIso(),
        };
        db.nextOrderNumber += 1;
        db.orders.push(order);
        return order;
      });
    },

    async findOrderByKey(orderKey) {
      return (await load()).orders.find((o) => o.orderKey === orderKey) ?? null;
    },

    async countOrdersByPhoneSince(phone, sinceIso) {
      return (await load()).orders.filter((o) => o.phone === phone && o.createdAt >= sinceIso).length;
    },

    async listOrders(o = {}) {
      const list = (await load()).orders.filter((x) => !o.status || x.status === o.status);
      return list.sort((a, b) => b.createdAt.localeCompare(a.createdAt) || b.number.localeCompare(a.number));
    },

    async getOrder(id) {
      return (await load()).orders.find((o) => o.id === id) ?? null;
    },

    async getOrderByNumber(number) {
      return (await load()).orders.find((o) => o.number === number) ?? null;
    },

    updateOrder(id, patch) {
      return mutate((db) => {
        const o = db.orders.find((x) => x.id === id);
        if (!o) throw new Error("Buyurtma topilmadi");
        if (patch.status !== undefined) o.status = patch.status;
        if (patch.adminNote !== undefined) o.adminNote = patch.adminNote;
        return { ...o };
      });
    },

    async getAdminByEmail(email) {
      const e = email.trim().toLowerCase();
      return (await load()).admins.find((a) => a.email.toLowerCase() === e) ?? null;
    },

    createAdmin(email, passwordHash) {
      return mutate((db) => {
        const e = email.trim().toLowerCase();
        const existing = db.admins.find((a) => a.email.toLowerCase() === e);
        if (existing) {
          existing.passwordHash = passwordHash;
          return { ...existing };
        }
        const admin: Admin = { id: randomUUID(), email: e, passwordHash };
        db.admins.push(admin);
        return admin;
      });
    },
  };
}

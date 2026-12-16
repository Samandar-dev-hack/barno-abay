import { randomUUID } from "node:crypto";
import { createClient, type PostgrestError } from "@supabase/supabase-js";
import type { Admin, Category, Order, OrderItem, OrderStatus, Product, Region } from "@/lib/domain/types";
import { buildProduct, extensionFor, sortProducts, uniqueSlug } from "./shared";
import { OrderKeyTakenError, type ShopStore } from "./types";

type Row = Record<string, unknown>;

export const PRODUCT_SELECT =
  "*, product_colors!product_colors_product_id_fkey(*, product_images!product_images_color_id_fkey(*)), stock!stock_product_id_fkey(*)";
export const ORDER_SELECT = "*, order_items!order_items_order_id_fkey(*)";

function check<T>(res: { data: T; error: PostgrestError | null }): T {
  if (res.error) throw new Error(`Supabase: ${res.error.message}`);
  return res.data;
}

function bySort<T extends Row>(rows: T[] | null | undefined): T[] {
  return [...(rows ?? [])].sort((a, b) => Number(a.sort) - Number(b.sort));
}

function toProduct(r: Row): Product {
  const colors = bySort(r.product_colors as Row[]).map((c) => ({
    id: String(c.id),
    name: String(c.name),
    hex: String(c.hex),
    images: bySort(c.product_images as Row[]).map((i) => ({ url: String(i.url), thumbUrl: String(i.thumb_url) })),
  }));
  return {
    id: String(r.id),
    slug: String(r.slug),
    name: String(r.name),
    description: String(r.description ?? ""),
    nameRu: (r.name_ru as string | null) ?? null,
    descriptionRu: (r.description_ru as string | null) ?? null,
    price: Number(r.price),
    oldPrice: r.old_price === null || r.old_price === undefined ? null : Number(r.old_price),
    categoryId: (r.category_id as string | null) ?? null,
    sizes: (r.sizes as string[]) ?? [],
    colors,
    stock: ((r.stock as Row[]) ?? []).map((s) => ({
      colorId: String(s.color_id),
      size: String(s.size),
      inStock: Boolean(s.in_stock),
    })),
    onRail: Boolean(r.on_rail),
    railImage: (r.rail_image as string | null) ?? null,
    isVisible: Boolean(r.is_visible),
    sort: Number(r.sort),
    createdAt: new Date(String(r.created_at)).toISOString(),
  };
}

function toOrder(r: Row): Order {
  const items: OrderItem[] = bySort(r.order_items as Row[]).map((i) => ({
    productId: (i.product_id as string | null) ?? null,
    colorId: (i.color_id as string | null) ?? null,
    name: String(i.name),
    colorName: String(i.color_name),
    size: String(i.size),
    price: Number(i.price),
    qty: Number(i.qty),
    thumbUrl: (i.thumb_url as string | null) ?? null,
  }));
  return {
    id: String(r.id),
    number: String(r.number),
    orderKey: String(r.order_key),
    customerName: String(r.customer_name),
    phone: String(r.phone),
    regionName: String(r.region_name),
    deliveryFee: Number(r.delivery_fee),
    itemsTotal: Number(r.items_total),
    total: Number(r.total),
    address: String(r.address),
    note: String(r.note ?? ""),
    adminNote: String(r.admin_note ?? ""),
    status: r.status as OrderStatus,
    createdAt: new Date(String(r.created_at)).toISOString(),
    items,
  };
}

function toCategory(r: Row): Category {
  return { id: String(r.id), name: String(r.name), slug: String(r.slug), sort: Number(r.sort) };
}

function toRegion(r: Row): Region {
  return { id: String(r.id), name: String(r.name), deliveryFee: Number(r.delivery_fee), sort: Number(r.sort) };
}

export function createSupabaseStore(url: string, serviceRoleKey: string): ShopStore {
  const db = createClient(url, serviceRoleKey, { auth: { persistSession: false, autoRefreshToken: false } });

  async function getProductRow(column: "id" | "slug", value: string): Promise<Product | null> {
    const row = check(await db.from("products").select(PRODUCT_SELECT).eq(column, value).maybeSingle());
    return row ? toProduct(row as Row) : null;
  }

  async function getOrderRow(column: "id" | "number" | "order_key", value: string): Promise<Order | null> {
    const row = check(await db.from("orders").select(ORDER_SELECT).eq(column, value).maybeSingle());
    return row ? toOrder(row as Row) : null;
  }

  return {
    async listCategories() {
      return (check(await db.from("categories").select("*").order("sort")) as Row[]).map(toCategory);
    },

    async saveCategory(c) {
      if (c.id) {
        const row = check(await db.from("categories").update({ name: c.name, sort: c.sort }).eq("id", c.id).select().single());
        return toCategory(row as Row);
      }
      const taken = new Set((check(await db.from("categories").select("slug")) as Row[]).map((r) => String(r.slug)));
      const row = check(
        await db
          .from("categories")
          .insert({ name: c.name, sort: c.sort, slug: uniqueSlug(c.name, taken, "turkum") })
          .select()
          .single(),
      );
      return toCategory(row as Row);
    },

    async deleteCategory(id) {
      check(await db.from("categories").delete().eq("id", id));
    },

    async listRegions() {
      return (check(await db.from("regions").select("*").order("sort")) as Row[]).map(toRegion);
    },

    async saveRegions(regions) {
      check(
        await db
          .from("regions")
          .upsert(regions.map((r) => ({ id: r.id, name: r.name, delivery_fee: r.deliveryFee, sort: r.sort }))),
      );
      const keep = regions.map((r) => r.id);
      const all = (check(await db.from("regions").select("id")) as Row[]).map((r) => String(r.id));
      const remove = all.filter((id) => !keep.includes(id));
      if (remove.length) check(await db.from("regions").delete().in("id", remove));
    },

    async listProducts(o = {}) {
      let q = db.from("products").select(PRODUCT_SELECT);
      if (!o.includeHidden) q = q.eq("is_visible", true);
      if (o.onRail) q = q.eq("on_rail", true);
      if (o.categorySlug) {
        const cat = check(await db.from("categories").select("id").eq("slug", o.categorySlug).maybeSingle()) as Row | null;
        if (!cat) return [];
        q = q.eq("category_id", String(cat.id));
      }
      return sortProducts((check(await q) as Row[]).map(toProduct));
    },

    getProduct(id) {
      return getProductRow("id", id);
    },

    async getProductBySlug(slug, o = {}) {
      const p = await getProductRow("slug", slug);
      if (!p || (!p.isVisible && !o.includeHidden)) return null;
      return p;
    },

    async saveProduct(input, id) {
      const existing = id ? await getProductRow("id", id) : null;
      let slug = existing?.slug;
      if (!slug) {
        const taken = new Set((check(await db.from("products").select("slug")) as Row[]).map((r) => String(r.slug)));
        slug = uniqueSlug(input.name, taken);
      }
      const p = buildProduct(input, existing, slug, new Date().toISOString());
      check(
        await db.from("products").upsert({
          id: p.id,
          slug: p.slug,
          name: p.name,
          description: p.description,
          name_ru: p.nameRu,
          description_ru: p.descriptionRu,
          price: p.price,
          old_price: p.oldPrice,
          category_id: p.categoryId,
          sizes: p.sizes,
          on_rail: p.onRail,
          rail_image: p.railImage,
          is_visible: p.isVisible,
          sort: p.sort,
          created_at: p.createdAt,
        }),
      );
      const colorIds = p.colors.map((c) => c.id);
      if (p.colors.length) {
        check(
          await db
            .from("product_colors")
            .upsert(p.colors.map((c, i) => ({ id: c.id, product_id: p.id, name: c.name, hex: c.hex, sort: i }))),
        );
      }
      if (p.stock.length) {
        check(
          await db.from("stock").upsert(
            p.stock.map((s) => ({ product_id: p.id, color_id: s.colorId, size: s.size, in_stock: s.inStock })),
            { onConflict: "product_id,color_id,size" },
          ),
        );
      }
      const sizeList = `(${p.sizes.map((s) => `"${s.replace(/"/g, "")}"`).join(",")})`;
      check(await db.from("stock").delete().eq("product_id", p.id).not("size", "in", sizeList));
      const oldImageIds = ((check(await db.from("product_images").select("id").eq("product_id", p.id)) as Row[]) ?? []).map((r) =>
        String(r.id),
      );
      const images = p.colors.flatMap((c) =>
        c.images.map((img, i) => ({ product_id: p.id, color_id: c.id, url: img.url, thumb_url: img.thumbUrl, sort: i })),
      );
      if (images.length) check(await db.from("product_images").insert(images));
      if (oldImageIds.length) check(await db.from("product_images").delete().in("id", oldImageIds));
      if (existing) {
        const gone = existing.colors.map((c) => c.id).filter((cid) => !colorIds.includes(cid));
        if (gone.length) check(await db.from("product_colors").delete().in("id", gone));
      }
      return (await getProductRow("id", p.id))!;
    },

    async deleteProduct(id) {
      check(await db.from("products").delete().eq("id", id));
    },

    async uploadImage(file) {
      const name = `${randomUUID()}.${extensionFor(file.name, file.type)}`;
      const { error } = await db.storage.from("products").upload(name, file.bytes, { contentType: file.type, upsert: false });
      if (error) throw new Error(`Supabase storage: ${error.message}`);
      return db.storage.from("products").getPublicUrl(name).data.publicUrl;
    },

    async createOrder(draft) {
      const inserted = await db
        .from("orders")
        .insert({
          order_key: draft.orderKey,
          customer_name: draft.customerName,
          phone: draft.phone,
          region_name: draft.regionName,
          delivery_fee: draft.deliveryFee,
          items_total: draft.itemsTotal,
          total: draft.total,
          address: draft.address,
          note: draft.note,
        })
        .select("id")
        .single();
      if (inserted.error?.code === "23505" && inserted.error.message.includes("order_key"))
        throw new OrderKeyTakenError(draft.orderKey);
      const row = check(inserted) as Row;
      const orderId = String(row.id);
      if (draft.items.length) {
        const res = await db.from("order_items").insert(
          draft.items.map((i, n) => ({
            order_id: orderId,
            product_id: i.productId,
            color_id: i.colorId,
            name: i.name,
            color_name: i.colorName,
            size: i.size,
            price: i.price,
            qty: i.qty,
            thumb_url: i.thumbUrl,
            sort: n,
          })),
        );
        if (res.error) {
          await db.from("orders").delete().eq("id", orderId);
          throw new Error(`Supabase: ${res.error.message}`);
        }
      }
      return (await getOrderRow("id", orderId))!;
    },

    findOrderByKey(orderKey) {
      return getOrderRow("order_key", orderKey);
    },

    async countOrdersByPhoneSince(phone, sinceIso) {
      const res = await db
        .from("orders")
        .select("id", { count: "exact", head: true })
        .eq("phone", phone)
        .gte("created_at", sinceIso);
      if (res.error) throw new Error(`Supabase: ${res.error.message}`);
      return res.count ?? 0;
    },

    async listOrders(o = {}) {
      let q = db.from("orders").select(ORDER_SELECT).order("created_at", { ascending: false });
      if (o.status) q = q.eq("status", o.status);
      return (check(await q) as Row[]).map(toOrder);
    },

    getOrder(id) {
      return getOrderRow("id", id);
    },

    getOrderByNumber(number) {
      return getOrderRow("number", number);
    },

    async updateOrder(id, patch) {
      const update: Row = {};
      if (patch.status !== undefined) update.status = patch.status;
      if (patch.adminNote !== undefined) update.admin_note = patch.adminNote;
      check(await db.from("orders").update(update).eq("id", id));
      const o = await getOrderRow("id", id);
      if (!o) throw new Error("Buyurtma topilmadi");
      return o;
    },

    async getAdminByEmail(email) {
      const row = check(await db.from("admins").select("*").eq("email", email.trim().toLowerCase()).maybeSingle()) as Row | null;
      return row
        ? ({ id: String(row.id), email: String(row.email), passwordHash: String(row.password_hash) } satisfies Admin)
        : null;
    },

    async createAdmin(email, passwordHash) {
      const row = check(
        await db
          .from("admins")
          .upsert({ email: email.trim().toLowerCase(), password_hash: passwordHash }, { onConflict: "email" })
          .select()
          .single(),
      ) as Row;
      return { id: String(row.id), email: String(row.email), passwordHash: String(row.password_hash) };
    },
  };
}

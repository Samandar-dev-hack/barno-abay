import { computeOrder, type LineProblem } from "@/lib/domain/pricing";
import type { Order, Product } from "@/lib/domain/types";
import { checkoutSchema, fieldErrors } from "@/lib/domain/validation";
import { OrderKeyTakenError, type ShopStore } from "@/lib/store/types";

export type PlaceOrderResult =
  | { ok: true; order: Order }
  | { ok: false; error: "invalid"; fieldErrors: Record<string, string> }
  | { ok: false; error: "unavailable"; problems: LineProblem[] }
  | { ok: false; error: "too_many" };

export type PlaceOrderDeps = {
  store: ShopStore;
  notify: (o: Order) => Promise<void>;
  now: () => Date;
};

const RATE_WINDOW_MS = 10 * 60 * 1000;
const RATE_LIMIT = 3;

export async function placeOrder(raw: unknown, deps: PlaceOrderDeps): Promise<PlaceOrderResult> {
  const parsed = checkoutSchema.safeParse(raw);
  if (!parsed.success) return { ok: false, error: "invalid", fieldErrors: fieldErrors(parsed.error.issues) };
  const input = parsed.data;
  if (input.website.trim()) return { ok: false, error: "invalid", fieldErrors: {} };

  const existing = await deps.store.findOrderByKey(input.orderKey);
  if (existing) return { ok: true, order: existing };

  const region = (await deps.store.listRegions()).find((r) => r.id === input.regionId);
  if (!region) return { ok: false, error: "invalid", fieldErrors: { regionId: "Viloyatni tanlang" } };

  const since = new Date(deps.now().getTime() - RATE_WINDOW_MS).toISOString();
  if ((await deps.store.countOrdersByPhoneSince(input.phone, since)) >= RATE_LIMIT) return { ok: false, error: "too_many" };

  const products = new Map<string, Product>();
  for (const id of new Set(input.lines.map((l) => l.productId))) {
    const p = await deps.store.getProduct(id);
    if (p) products.set(id, p);
  }
  const priced = computeOrder(input.lines, products, region);
  if (!priced.ok) return { ok: false, error: "unavailable", problems: priced.problems };

  let order: Order;
  try {
    order = await deps.store.createOrder({
      orderKey: input.orderKey,
      customerName: input.customerName,
      phone: input.phone,
      regionName: region.name,
      deliveryFee: priced.deliveryFee,
      itemsTotal: priced.itemsTotal,
      total: priced.total,
      address: input.address,
      note: input.note,
      items: priced.items,
    });
  } catch (e) {
    if (!(e instanceof OrderKeyTakenError)) throw e;
    const first = await deps.store.findOrderByKey(input.orderKey);
    if (!first) throw e;
    return { ok: true, order: first };
  }

  try {
    await deps.notify(order);
  } catch (e) {
    console.error(`Buyurtma ${order.number} Telegram'ga yuborilmadi`, e);
  }
  return { ok: true, order };
}

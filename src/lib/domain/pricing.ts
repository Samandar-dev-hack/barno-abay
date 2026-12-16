import { isInStock } from "./stock";
import type { CartLine, OrderItem, Product, Region } from "./types";

export type LineProblemReason = "not_found" | "hidden" | "bad_option" | "out_of_stock" | "price_changed";

export type LineProblem = { index: number; reason: LineProblemReason; price?: number };

export type ComputedOrder =
  | { ok: true; items: OrderItem[]; itemsTotal: number; deliveryFee: number; total: number }
  | { ok: false; problems: LineProblem[] };

export function computeOrder(lines: CartLine[], products: Map<string, Product>, region: Region): ComputedOrder {
  const problems: LineProblem[] = [];
  const items: OrderItem[] = [];
  lines.forEach((line, index) => {
    const p = products.get(line.productId);
    if (!p) return problems.push({ index, reason: "not_found" });
    if (!p.isVisible) return problems.push({ index, reason: "hidden" });
    const color = p.colors.find((c) => c.id === line.colorId);
    if (!color || !p.sizes.includes(line.size)) return problems.push({ index, reason: "bad_option" });
    if (!isInStock(p, color.id, line.size)) return problems.push({ index, reason: "out_of_stock" });
    if (line.seenPrice !== undefined && line.seenPrice !== p.price)
      return problems.push({ index, reason: "price_changed", price: p.price });
    items.push({
      productId: p.id,
      colorId: color.id,
      name: p.name,
      colorName: color.name,
      size: line.size,
      price: p.price,
      qty: line.qty,
      thumbUrl: color.images[0]?.thumbUrl ?? null,
    });
  });
  if (problems.length) return { ok: false, problems };
  const itemsTotal = items.reduce((sum, i) => sum + i.price * i.qty, 0);
  return { ok: true, items, itemsTotal, deliveryFee: region.deliveryFee, total: itemsTotal + region.deliveryFee };
}

export const PROBLEM_TEXT: Record<LineProblemReason, string> = {
  not_found: "Bu abaya endi sotuvda yo'q",
  hidden: "Bu abaya endi sotuvda yo'q",
  bad_option: "Bu rang yoki razmer endi yo'q",
  out_of_stock: "Bu razmer tugadi",
  price_changed: "Narxi o'zgardi",
};

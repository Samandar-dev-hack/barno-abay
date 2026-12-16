import { randomUUID } from "node:crypto";
import { fullStockGrid } from "@/lib/domain/stock";
import type { Product, ProductInput } from "@/lib/domain/types";
import { slugify } from "@/lib/format";

export function uniqueSlug(name: string, taken: Set<string>, fallback = "abaya"): string {
  const base = slugify(name) || fallback;
  if (!taken.has(base)) return base;
  let n = 2;
  while (taken.has(`${base}-${n}`)) n++;
  return `${base}-${n}`;
}

export function sortProducts(list: Product[]): Product[] {
  return [...list].sort((a, b) => a.sort - b.sort || b.createdAt.localeCompare(a.createdAt));
}

export function extensionFor(name: string, type: string): string {
  const fromType: Record<string, string> = {
    "image/webp": "webp",
    "image/png": "png",
    "image/jpeg": "jpg",
    "image/svg+xml": "svg",
  };
  if (fromType[type]) return fromType[type];
  const m = /\.([a-z0-9]{2,5})$/i.exec(name);
  return m ? m[1].toLowerCase() : "bin";
}

export function buildProduct(input: ProductInput, existing: Product | null, slug: string, now: string): Product {
  const colors = input.colors.map((c) => ({ ...c, id: c.id ?? randomUUID() }));
  return {
    ...input,
    id: existing?.id ?? randomUUID(),
    slug,
    createdAt: existing?.createdAt ?? now,
    colors,
    stock: fullStockGrid(colors, input.sizes, input.stock),
  };
}

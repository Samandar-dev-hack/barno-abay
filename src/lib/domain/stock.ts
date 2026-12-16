import type { ImageRef, Product, StockCell } from "./types";

export function isInStock(p: Product, colorId: string, size: string): boolean {
  return p.stock.some((s) => s.colorId === colorId && s.size === size && s.inStock);
}

export function colorAvailable(p: Product, colorId: string): boolean {
  return p.sizes.some((size) => isInStock(p, colorId, size));
}

export function productAvailable(p: Product): boolean {
  return p.colors.some((c) => colorAvailable(p, c.id));
}

export function mainImage(p: Pick<Product, "colors">): ImageRef | null {
  return p.colors[0]?.images[0] ?? null;
}

export function fullStockGrid(colors: { id: string }[], sizes: string[], previous: StockCell[]): StockCell[] {
  return colors.flatMap((c) =>
    sizes.map((size) => {
      const old = previous.find((s) => s.colorId === c.id && s.size === size);
      return { colorId: c.id, size, inStock: old ? old.inStock : true };
    }),
  );
}

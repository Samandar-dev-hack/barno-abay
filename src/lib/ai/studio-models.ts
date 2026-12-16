import type { Product } from "@/lib/domain/types";

export type StudioModelRef = { id: string; name: string; url: string; thumbUrl: string };

export function studioModels(products: Product[], exceptId?: string): StudioModelRef[] {
  return products.flatMap((p) => {
    const main = p.colors[0]?.images[0];
    return p.id !== exceptId && main ? [{ id: p.id, name: p.name, url: main.url, thumbUrl: main.thumbUrl }] : [];
  });
}

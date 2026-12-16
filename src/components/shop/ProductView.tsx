"use client";

import type { Product } from "@/lib/domain/types";
import { ProductOptions } from "./ProductOptions";

export function ProductView({ product }: { product: Product }) {
  return <ProductOptions product={product} onAdd={() => {}} />;
}

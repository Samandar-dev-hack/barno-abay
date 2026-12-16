"use client";

import type { Product } from "@/lib/domain/types";
import { useCart } from "./CartProvider";
import { ProductOptions } from "./ProductOptions";

export function ProductView({ product }: { product: Product }) {
  const { add } = useCart();
  return <ProductOptions product={product} onAdd={add} />;
}

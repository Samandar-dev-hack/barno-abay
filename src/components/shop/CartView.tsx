"use client";

import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { checkoutAction } from "@/app/actions/checkout";
import type { Product, Region } from "@/lib/domain/types";
import { useCart } from "./CartProvider";
import { CheckoutForm } from "./CheckoutForm";

export function CartView({ products, regions }: { products: Product[]; regions: Region[] }) {
  const cart = useCart();
  const router = useRouter();
  const [sent, setSent] = useState(false);

  if (!cart.ready) return <p className="py-24 text-center text-muted">Yuklanmoqda…</p>;
  if (sent) return <p className="py-24 text-center text-muted">Buyurtma yuborildi…</p>;
  if (cart.lines.length === 0)
    return (
      <div className="py-24 text-center">
        <p className="font-serif text-3xl">Savat bo&apos;sh</p>
        <Link
          href="/katalog"
          className="mt-6 inline-flex h-12 items-center rounded-full bg-ink px-8 text-sm font-semibold text-bg"
        >
          Katalogga o&apos;tish
        </Link>
      </div>
    );

  return (
    <CheckoutForm
      lines={cart.lines}
      products={products}
      regions={regions}
      action={checkoutAction}
      onSetQty={cart.setQty}
      onRemoveLine={cart.remove}
      onSuccess={(order) => {
        setSent(true);
        cart.clear();
        window.scrollTo({ top: 0 });
        router.push(`/rahmat/${order.number}`);
      }}
    />
  );
}

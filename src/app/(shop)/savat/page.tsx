import type { Metadata } from "next";
import { CartView } from "@/components/shop/CartView";
import { getStore } from "@/lib/store";

export const metadata: Metadata = { title: "Savat", robots: { index: false } };
export const dynamic = "force-dynamic";

export default async function CartPage() {
  const store = getStore();
  const [products, regions] = await Promise.all([store.listProducts({ includeHidden: true }), store.listRegions()]);
  return (
    <div className="mx-auto max-w-7xl px-4 pt-10 sm:px-6">
      <h1 className="mb-8 font-serif text-5xl">Savat</h1>
      <CartView products={products} regions={regions} />
    </div>
  );
}

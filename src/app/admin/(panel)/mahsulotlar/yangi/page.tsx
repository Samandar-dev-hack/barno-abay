import type { Metadata } from "next";
import Link from "next/link";
import { ProductEditor } from "@/components/admin/ProductEditor";
import { studioModels } from "@/lib/ai/studio-models";
import { getStore } from "@/lib/store";

export const metadata: Metadata = { title: "Yangi abaya" };

export default async function NewProductPage() {
  const store = getStore();
  const [categories, products] = await Promise.all([store.listCategories(), store.listProducts({ includeHidden: true })]);
  return (
    <div className="mx-auto max-w-3xl">
      <Link href="/admin/mahsulotlar" className="text-sm text-muted hover:text-ink">
        ← Mahsulotlar
      </Link>
      <h1 className="mt-2 mb-6 font-serif text-4xl">Yangi abaya</h1>
      <ProductEditor product={null} categories={categories} models={studioModels(products)} />
    </div>
  );
}

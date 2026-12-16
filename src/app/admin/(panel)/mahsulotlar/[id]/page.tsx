import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ProductEditor } from "@/components/admin/ProductEditor";
import { studioModels } from "@/lib/ai/studio-models";
import { getStore } from "@/lib/store";

export const metadata: Metadata = { title: "Abayani tahrirlash" };

export default async function EditProductPage({ params }: PageProps<"/admin/mahsulotlar/[id]">) {
  const { id } = await params;
  const store = getStore();
  const [product, categories, products] = await Promise.all([
    store.getProduct(id),
    store.listCategories(),
    store.listProducts({ includeHidden: true }),
  ]);
  if (!product) notFound();
  return (
    <div className="mx-auto max-w-3xl">
      <div className="flex items-center justify-between gap-4">
        <Link href="/admin/mahsulotlar" className="text-sm text-muted hover:text-ink">
          ← Mahsulotlar
        </Link>
        {product.isVisible && (
          <Link href={`/abaya/${product.slug}`} target="_blank" className="text-sm text-muted hover:text-ink">
            Saytda ko&apos;rish ↗
          </Link>
        )}
      </div>
      <h1 className="mt-2 mb-6 font-serif text-4xl">{product.name}</h1>
      <ProductEditor key={product.id} product={product} categories={categories} models={studioModels(products, product.id)} />
    </div>
  );
}

import type { Metadata } from "next";
import { CategoryManager } from "@/components/admin/CategoryManager";
import { getStore } from "@/lib/store";

export const metadata: Metadata = { title: "Turkumlar" };

export default async function CategoriesPage() {
  const store = getStore();
  const [categories, products] = await Promise.all([store.listCategories(), store.listProducts({ includeHidden: true })]);
  const counts: Record<string, number> = {};
  for (const p of products) if (p.categoryId) counts[p.categoryId] = (counts[p.categoryId] ?? 0) + 1;
  return (
    <div className="mx-auto max-w-2xl">
      <h1 className="font-serif text-4xl">Turkumlar</h1>
      <p className="mt-2 text-sm text-muted">Saytdagi katalog shu tartibda ko&apos;rinadi.</p>
      <CategoryManager key={categories.map((c) => c.id + c.name + c.sort).join()} categories={categories} counts={counts} />
    </div>
  );
}

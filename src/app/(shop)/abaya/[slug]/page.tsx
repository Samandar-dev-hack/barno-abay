import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ProductView } from "@/components/shop/ProductView";
import { ProductCard } from "@/components/shop/ProductCard";
import { mainImage } from "@/lib/domain/stock";
import { formatSom } from "@/lib/format";
import { getStore } from "@/lib/store";

export const revalidate = 60;

export function generateStaticParams() {
  return [];
}

export async function generateMetadata({ params }: PageProps<"/abaya/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const p = await getStore().getProductBySlug(slug);
  if (!p) return { title: "Topilmadi" };
  const img = mainImage(p);
  return {
    title: p.name,
    description: `${p.name} — ${formatSom(p.price)}. ${p.description}`.slice(0, 160),
    openGraph: { title: p.name, description: formatSom(p.price), images: img ? [img.url] : undefined },
  };
}

export default async function ProductPage({ params }: PageProps<"/abaya/[slug]">) {
  const { slug } = await params;
  const store = getStore();
  const product = await store.getProductBySlug(slug);
  if (!product) notFound();
  const related = (await store.listProducts())
    .filter((p) => p.id !== product.id && p.categoryId === product.categoryId)
    .slice(0, 4);

  return (
    <div className="mx-auto max-w-7xl px-4 pt-6 sm:px-6">
      <nav aria-label="Yo'l" className="mb-6 text-sm text-muted">
        <Link href="/" className="hover:text-ink">
          Bosh sahifa
        </Link>{" "}
        /{" "}
        <Link href="/katalog" className="hover:text-ink">
          Katalog
        </Link>
      </nav>
      <ProductView product={product} />
      {related.length > 0 && (
        <section className="mt-24" aria-labelledby="oxshash">
          <h2 id="oxshash" className="font-serif text-3xl">
            O&apos;xshash abayalar
          </h2>
          <ul className="mt-6 grid grid-cols-2 gap-x-3 gap-y-8 sm:grid-cols-4 sm:gap-x-5">
            {related.map((p) => (
              <li key={p.id}>
                <ProductCard product={p} />
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}

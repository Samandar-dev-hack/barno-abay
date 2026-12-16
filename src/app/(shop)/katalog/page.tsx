import type { Metadata } from "next";
import Link from "next/link";
import { ProductCard } from "@/components/shop/ProductCard";
import { getStore } from "@/lib/store";

export const metadata: Metadata = { title: "Katalog" };

const SORTS = [
  { value: "yangi", label: "Yangilari" },
  { value: "arzon", label: "Arzonroq" },
  { value: "qimmat", label: "Qimmatroq" },
];

export default async function CatalogPage({ searchParams }: PageProps<"/katalog">) {
  const sp = await searchParams;
  const turkum = typeof sp.turkum === "string" ? sp.turkum : "";
  const saralash = typeof sp.saralash === "string" ? sp.saralash : "yangi";
  const store = getStore();
  const [categories, products] = await Promise.all([
    store.listCategories(),
    store.listProducts(turkum ? { categorySlug: turkum } : {}),
  ]);
  const sorted = [...products].sort((a, b) =>
    saralash === "arzon" ? a.price - b.price : saralash === "qimmat" ? b.price - a.price : b.createdAt.localeCompare(a.createdAt),
  );
  const current = categories.find((c) => c.slug === turkum);
  const href = (t: string, s: string) => {
    const q = new URLSearchParams();
    if (t) q.set("turkum", t);
    if (s !== "yangi") q.set("saralash", s);
    const qs = q.toString();
    return qs ? `/katalog?${qs}` : "/katalog";
  };

  return (
    <div className="mx-auto max-w-7xl px-4 pt-10 pb-6 sm:px-6">
      <p className="text-xs tracking-[0.3em] text-muted uppercase">Katalog</p>
      <h1 className="mt-2 font-serif text-5xl">{current?.name ?? "Barcha abayalar"}</h1>

      <div className="mt-8 flex flex-col gap-4 border-y border-line py-4 md:flex-row md:items-center md:justify-between">
        <nav aria-label="Turkumlar" className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4">
          {[{ slug: "", name: "Hammasi" }, ...categories].map((c) => {
            const active = c.slug === turkum;
            return (
              <Link
                key={c.slug || "all"}
                href={href(c.slug, saralash)}
                aria-current={active ? "page" : undefined}
                className={`shrink-0 rounded-full border px-4 py-2.5 text-sm transition ${active ? "border-ink bg-ink text-bg" : "border-line hover:border-ink"}`}
              >
                {c.name}
              </Link>
            );
          })}
        </nav>
        <nav aria-label="Saralash" className="flex items-center gap-1 text-sm">
          <span className="mr-2 text-muted">Saralash:</span>
          {SORTS.map((s) => (
            <Link
              key={s.value}
              href={href(turkum, s.value)}
              aria-current={s.value === saralash ? "true" : undefined}
              className={`rounded-full px-3 py-2 ${s.value === saralash ? "bg-line/70 font-semibold" : "text-muted hover:text-ink"}`}
            >
              {s.label}
            </Link>
          ))}
        </nav>
      </div>

      {sorted.length === 0 ? (
        <p className="py-24 text-center text-muted">Bu turkumda hozircha abaya yo&apos;q</p>
      ) : (
        <ul className="mt-8 grid grid-cols-2 gap-x-3 gap-y-8 sm:grid-cols-3 sm:gap-x-5 lg:grid-cols-4">
          {sorted.map((p, i) => (
            <li key={p.id}>
              <ProductCard product={p} eager={i < 4} />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

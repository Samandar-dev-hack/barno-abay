import type { Metadata } from "next";
import Link from "next/link";
import { mainImage, productAvailable } from "@/lib/domain/stock";
import { formatSom } from "@/lib/format";
import { getStore } from "@/lib/store";

export const metadata: Metadata = { title: "Mahsulotlar" };

export default async function ProductsAdminPage({ searchParams }: PageProps<"/admin/mahsulotlar">) {
  const sp = await searchParams;
  const q = typeof sp.q === "string" ? sp.q.trim().toLowerCase() : "";
  const all = await getStore().listProducts({ includeHidden: true });
  const list = q ? all.filter((p) => p.name.toLowerCase().includes(q)) : all;

  return (
    <div className="mx-auto max-w-4xl">
      <div className="flex items-center justify-between gap-4">
        <h1 className="font-serif text-4xl">Mahsulotlar</h1>
        <Link
          href="/admin/mahsulotlar/yangi"
          className="hidden h-11 items-center rounded-full bg-ink px-5 text-sm font-semibold text-bg md:inline-flex"
        >
          + Yangi abaya
        </Link>
      </div>
      <form className="mt-5">
        <label className="sr-only" htmlFor="q">
          Qidirish
        </label>
        <input
          id="q"
          name="q"
          defaultValue={q}
          placeholder="Nomi bo'yicha qidirish"
          className="h-12 w-full rounded-2xl border border-line bg-surface px-4 outline-none focus:border-ink"
        />
      </form>
      <p className="mt-4 text-sm text-muted">{list.length} ta abaya</p>
      <ul className="mt-3 divide-y divide-line overflow-hidden rounded-3xl bg-surface">
        {list.map((p) => {
          const img = mainImage(p);
          const status = !p.isVisible ? "Yashirin" : !productAvailable(p) ? "Tugadi" : "Ko'rinadi";
          return (
            <li key={p.id}>
              <Link href={`/admin/mahsulotlar/${p.id}`} className="flex items-center gap-4 p-3 hover:bg-bg">
                <span className="h-16 w-13 shrink-0 overflow-hidden rounded-xl bg-bg">
                  {img && (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={img.thumbUrl} alt="" className="h-full w-full object-contain" />
                  )}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate">{p.name}</span>
                  <span className="text-sm text-muted">
                    {formatSom(p.price)} · {p.colors.length} rang
                  </span>
                </span>
                <span
                  className={`rounded-full px-3 py-1 text-xs ${status === "Ko'rinadi" ? "bg-line/60" : status === "Tugadi" ? "bg-ink text-bg" : "border border-line text-muted"}`}
                >
                  {status}
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
      <Link
        href="/admin/mahsulotlar/yangi"
        className="fixed right-4 bottom-20 z-30 flex h-14 items-center rounded-full bg-ink px-6 text-sm font-semibold text-bg shadow-lg md:hidden"
      >
        + Yangi abaya
      </Link>
    </div>
  );
}

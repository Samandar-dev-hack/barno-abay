import Link from "next/link";
import { HangerRail } from "@/components/shop/HangerRail";
import { ProductCard } from "@/components/shop/ProductCard";
import { SHOP_CONTACTS } from "@/components/shop/Footer";
import { mainImage } from "@/lib/domain/stock";
import { getStore } from "@/lib/store";

export const revalidate = 60;

export default async function HomePage() {
  const store = getStore();
  const [rail, all, categories] = await Promise.all([
    store.listProducts({ onRail: true }),
    store.listProducts(),
    store.listCategories(),
  ]);
  const newest = [...all].sort((a, b) => b.createdAt.localeCompare(a.createdAt)).slice(0, 8);
  const covers = new Map(categories.map((c) => [c.id, all.find((p) => p.categoryId === c.id)] as const).filter(([, p]) => p));

  return (
    <>
      <section className="relative flex min-h-[calc(100svh-4rem)] flex-col justify-between overflow-hidden pt-10 sm:pt-14">
        <div className="mx-auto w-full max-w-7xl px-4 sm:px-6">
          <p className="text-xs tracking-[0.3em] text-muted uppercase">Abayalar dunyosi · Dubay</p>
          <h1 className="mt-3 max-w-3xl font-serif text-[2.6rem] leading-[1.05] sm:text-6xl lg:text-7xl">
            Har biri o&apos;z <span className="italic text-gold-deep">ilgichida</span> sizni kutmoqda
          </h1>
        </div>

        <div className="mt-10 sm:mt-14">
          <HangerRail products={rail.slice(0, 12)} />
        </div>

        <div className="mx-auto flex w-full max-w-7xl flex-col gap-6 px-4 pt-6 pb-10 sm:flex-row sm:items-end sm:justify-between sm:px-6">
          <p className="flex items-center gap-3 text-sm text-muted">
            <span className="h-px w-8 bg-muted" aria-hidden="true" />
            Abayani tanlang · yaqindan ko&apos;rish uchun bosing
          </p>
          <div className="sm:text-right">
            <p className="font-serif text-2xl leading-snug">
              Dubay sifati.
              <br />
              Sizning o&apos;lchamingizda.
            </p>
            <Link
              href="/katalog"
              className="mt-3 inline-flex items-center gap-2 border-b border-ink pb-1 text-sm font-semibold tracking-wide hover:text-gold-deep"
            >
              Katalogga o&apos;tish <span aria-hidden="true">→</span>
            </Link>
          </div>
        </div>
      </section>

      {categories.length > 0 && (
        <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6" aria-labelledby="turkumlar">
          <h2 id="turkumlar" className="font-serif text-4xl">
            Turkumlar
          </h2>
          <ul className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-4 sm:gap-5">
            {categories.map((c) => {
              const cover = covers.get(c.id);
              const img = cover ? mainImage(cover) : null;
              return (
                <li key={c.id}>
                  <Link
                    href={`/katalog?turkum=${c.slug}`}
                    className="group relative flex aspect-[4/5] flex-col justify-end overflow-hidden rounded-3xl bg-[#efe7db] p-4"
                  >
                    {img && (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={img.thumbUrl}
                        alt=""
                        loading="lazy"
                        className="absolute inset-0 m-auto h-[85%] object-contain transition duration-500 group-hover:scale-105"
                      />
                    )}
                    <span className="relative rounded-full bg-surface/90 px-4 py-2 text-center font-serif text-xl backdrop-blur">
                      {c.name}
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </section>
      )}

      {newest.length > 0 && (
        <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6" aria-labelledby="yangi">
          <div className="flex items-end justify-between gap-4">
            <h2 id="yangi" className="font-serif text-4xl">
              Yangi kelganlar
            </h2>
            <Link href="/katalog" className="text-sm text-muted hover:text-ink">
              Hammasi →
            </Link>
          </div>
          <ul className="mt-8 grid grid-cols-2 gap-x-3 gap-y-8 sm:grid-cols-3 sm:gap-x-5 lg:grid-cols-4">
            {newest.map((p) => (
              <li key={p.id}>
                <ProductCard product={p} />
              </li>
            ))}
          </ul>
        </section>
      )}

      <section id="biz" className="mx-auto mt-16 max-w-7xl px-4 sm:px-6">
        <div className="grid gap-10 rounded-[2.5rem] bg-ink px-6 py-14 text-bg sm:grid-cols-[1.2fr_1fr] sm:px-12">
          <div>
            <p className="text-xs tracking-[0.3em] text-bg/60 uppercase">Biz haqimizda</p>
            <h2 className="mt-4 font-serif text-4xl leading-tight sm:text-5xl">
              501 ming ayol ishongan <span className="italic text-gold">abaya</span> do&apos;koni
            </h2>
          </div>
          <div className="flex flex-col justify-end gap-6 text-sm leading-relaxed text-bg/75">
            <p>
              Abayalarimizni Dubaydan o&apos;zimiz tanlab olib kelamiz. Har birini qo&apos;limizdan o&apos;tkazib, o&apos;lchami
              va sifatini tekshirib, butun O&apos;zbekiston bo&apos;ylab yetkazib beramiz.
            </p>
            <div className="flex flex-wrap gap-3">
              <a
                href={SHOP_CONTACTS.instagram}
                target="_blank"
                rel="noopener noreferrer"
                className="rounded-full bg-bg px-5 py-3 font-semibold text-ink hover:bg-gold"
              >
                Instagram
              </a>
              <a
                href={SHOP_CONTACTS.telegram}
                target="_blank"
                rel="noopener noreferrer"
                className="rounded-full border border-bg/30 px-5 py-3 font-semibold hover:border-bg"
              >
                Telegram
              </a>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}

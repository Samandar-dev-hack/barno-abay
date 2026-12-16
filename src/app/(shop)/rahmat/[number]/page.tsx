import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { SHOP_CONTACTS } from "@/components/shop/Footer";
import { formatSom } from "@/lib/format";
import { getStore } from "@/lib/store";

export const metadata: Metadata = { title: "Rahmat", robots: { index: false } };
export const dynamic = "force-dynamic";

export default async function ThanksPage({ params }: PageProps<"/rahmat/[number]">) {
  const { number } = await params;
  const order = await getStore().getOrderByNumber(decodeURIComponent(number));
  if (!order) notFound();
  return (
    <div className="mx-auto flex max-w-xl flex-col items-center px-4 py-20 text-center">
      <div className="flex h-16 w-16 items-center justify-center rounded-full bg-ink text-2xl text-bg" aria-hidden="true">
        ✓
      </div>
      <h1 className="mt-6 font-serif text-5xl leading-tight">Rahmat! Buyurtmangiz qabul qilindi</h1>
      <p className="mt-6 text-lg">
        Buyurtma raqami: <strong>{order.number}</strong>
      </p>
      <p className="mt-1 text-lg">
        Jami: <strong>{formatSom(order.total)}</strong>
      </p>
      <p className="mt-6 leading-relaxed text-muted">
        Barno tez orada sizga qo&apos;ng&apos;iroq qilib, buyurtmani tasdiqlaydi va yetkazib berish vaqtini aytadi.
      </p>
      <div className="mt-10 flex flex-wrap justify-center gap-3">
        <a
          href={SHOP_CONTACTS.telegram}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex h-12 items-center rounded-full bg-ink px-6 text-sm font-semibold text-bg"
        >
          Telegram&apos;da yozish
        </a>
        <Link
          href="/katalog"
          className="inline-flex h-12 items-center rounded-full border border-line px-6 text-sm font-semibold"
        >
          Xaridni davom ettirish
        </Link>
      </div>
    </div>
  );
}

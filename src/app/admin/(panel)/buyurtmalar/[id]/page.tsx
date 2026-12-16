import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { OrderControls } from "@/components/admin/OrderControls";
import { formatPhone, formatSom, formatWhen } from "@/lib/format";
import { getStore } from "@/lib/store";

export const metadata: Metadata = { title: "Buyurtma" };

export default async function OrderPage({ params }: PageProps<"/admin/buyurtmalar/[id]">) {
  const { id } = await params;
  const order = await getStore().getOrder(id);
  if (!order) notFound();
  const tel = order.phone;

  return (
    <div className="mx-auto max-w-3xl">
      <Link href="/admin/buyurtmalar" className="text-sm text-muted hover:text-ink">
        ← Buyurtmalar
      </Link>
      <div className="mt-2 flex flex-wrap items-baseline justify-between gap-2">
        <h1 className="font-serif text-4xl">{order.number}</h1>
        <span className="text-sm text-muted">{formatWhen(order.createdAt)}</span>
      </div>

      <section className="mt-6 rounded-[2rem] bg-surface p-5 sm:p-7">
        <p className="text-lg font-semibold">{order.customerName}</p>
        <p className="mt-1">{formatPhone(order.phone)}</p>
        <p className="mt-1 text-muted">
          {order.regionName}, {order.address}
        </p>
        {order.note && <p className="mt-3 rounded-2xl bg-bg px-4 py-3 text-sm">Mijoz izohi: {order.note}</p>}
        <div className="mt-4 flex flex-wrap gap-2">
          <a href={`tel:${tel}`} className="inline-flex h-11 items-center rounded-full bg-ink px-5 text-sm font-semibold text-bg">
            Qo&apos;ng&apos;iroq qilish
          </a>
          <a
            href={`https://t.me/${tel}`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex h-11 items-center rounded-full border border-line px-5 text-sm font-semibold"
          >
            Telegram&apos;da yozish
          </a>
        </div>
      </section>

      <section className="mt-4 rounded-[2rem] bg-surface p-5 sm:p-7">
        <ul className="divide-y divide-line">
          {order.items.map((i, n) => (
            <li key={n} className="flex gap-4 py-3">
              <span className="h-20 w-16 shrink-0 overflow-hidden rounded-xl bg-bg">
                {i.thumbUrl && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={i.thumbUrl} alt="" className="h-full w-full object-contain" />
                )}
              </span>
              <span className="flex-1 text-sm">
                <span className="block text-base">{i.name}</span>
                <span className="text-muted">
                  {i.colorName} · {i.size} · {i.qty} ta
                </span>
              </span>
              <span className="text-sm font-semibold whitespace-nowrap">{formatSom(i.price * i.qty)}</span>
            </li>
          ))}
        </ul>
        <dl className="mt-3 space-y-1 border-t border-line pt-3 text-sm">
          <div className="flex justify-between text-muted">
            <dt>Yetkazish</dt>
            <dd>{order.deliveryFee === 0 ? "bepul" : formatSom(order.deliveryFee)}</dd>
          </div>
          <div className="flex justify-between text-base font-semibold">
            <dt>Jami</dt>
            <dd>{formatSom(order.total)}</dd>
          </div>
        </dl>
      </section>

      <OrderControls id={order.id} status={order.status} adminNote={order.adminNote} />
    </div>
  );
}

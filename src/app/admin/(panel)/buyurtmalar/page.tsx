import type { Metadata } from "next";
import Link from "next/link";
import { MobileLogout } from "@/components/admin/AdminNav";
import { ORDER_STATUS_LABELS, ORDER_STATUSES, type OrderStatus } from "@/lib/domain/types";
import { formatPhone, formatSom, formatWhen } from "@/lib/format";
import { getStore } from "@/lib/store";

export const metadata: Metadata = { title: "Buyurtmalar" };

const CHIP: Record<OrderStatus, string> = {
  new: "bg-gold-deep text-bg",
  confirmed: "bg-ink text-bg",
  shipped: "bg-line text-ink",
  done: "border border-line text-muted",
  cancelled: "border border-line text-muted line-through",
};

export default async function OrdersPage({ searchParams }: PageProps<"/admin/buyurtmalar">) {
  const sp = await searchParams;
  const holat = ORDER_STATUSES.find((s) => s === sp.holat);
  const all = await getStore().listOrders();
  const list = holat ? all.filter((o) => o.status === holat) : all;
  const count = (s: OrderStatus) => all.filter((o) => o.status === s).length;
  const now = new Date();

  return (
    <div className="mx-auto max-w-4xl">
      <div className="flex items-center justify-between">
        <h1 className="font-serif text-4xl">Buyurtmalar</h1>
        <MobileLogout />
      </div>
      <nav aria-label="Holat bo'yicha" className="no-scrollbar -mx-4 mt-5 flex gap-2 overflow-x-auto px-4">
        <Link
          href="/admin/buyurtmalar"
          aria-current={!holat ? "page" : undefined}
          className={`shrink-0 rounded-full border px-4 py-2.5 text-sm ${!holat ? "border-ink bg-ink text-bg" : "border-line"}`}
        >
          Hammasi {all.length}
        </Link>
        {ORDER_STATUSES.map((s) => (
          <Link
            key={s}
            href={`/admin/buyurtmalar?holat=${s}`}
            aria-current={holat === s ? "page" : undefined}
            className={`shrink-0 rounded-full border px-4 py-2.5 text-sm ${holat === s ? "border-ink bg-ink text-bg" : "border-line"}`}
          >
            {ORDER_STATUS_LABELS[s]} {count(s)}
          </Link>
        ))}
      </nav>

      {list.length === 0 ? (
        <p className="py-20 text-center text-muted">Hozircha buyurtma yo&apos;q</p>
      ) : (
        <ul className="mt-5 flex flex-col gap-3">
          {list.map((o) => (
            <li key={o.id}>
              <Link
                href={`/admin/buyurtmalar/${o.id}`}
                className={`block rounded-3xl bg-surface p-4 transition hover:shadow-md ${o.status === "new" ? "ring-2 ring-gold/60" : ""}`}
              >
                <div className="flex items-center justify-between gap-3">
                  <span className="font-semibold">{o.number}</span>
                  <span className={`rounded-full px-3 py-1 text-xs ${CHIP[o.status]}`}>{ORDER_STATUS_LABELS[o.status]}</span>
                </div>
                <div className="mt-2 flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 text-sm">
                  <span>
                    {o.customerName} · <span className="whitespace-nowrap">{formatPhone(o.phone)}</span>
                  </span>
                  <span className="font-semibold whitespace-nowrap">{formatSom(o.total)}</span>
                </div>
                <div className="mt-1 flex justify-between gap-3 text-xs text-muted">
                  <span>
                    {o.regionName} · {o.items.reduce((n, i) => n + i.qty, 0)} ta abaya
                  </span>
                  <span>{formatWhen(o.createdAt, now)}</span>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

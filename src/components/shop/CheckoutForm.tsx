"use client";

import Link from "next/link";
import { useMemo, useRef, useState } from "react";
import { PROBLEM_TEXT, type LineProblem } from "@/lib/domain/pricing";
import type { CartLine, Order, Product, Region } from "@/lib/domain/types";
import { formatSom } from "@/lib/format";
import type { PlaceOrderResult } from "@/lib/orders/place-order";

export type CheckoutFormProps = {
  lines: CartLine[];
  products: Product[];
  regions: Region[];
  action: (raw: unknown) => Promise<PlaceOrderResult>;
  onSetQty: (index: number, qty: number) => void;
  onRemoveLine: (index: number) => void;
  onSuccess: (order: Order) => void;
};

function newKey() {
  return typeof crypto !== "undefined" && "randomUUID" in crypto
    ? crypto.randomUUID()
    : `${Date.now()}-${Math.random().toString(36).slice(2)}`;
}

const inputClass =
  "mt-1.5 block h-12 w-full rounded-2xl border border-line bg-surface px-4 text-base outline-none transition focus:border-ink aria-[invalid=true]:border-danger";

export function CheckoutForm({ lines, products, regions, action, onSetQty, onRemoveLine, onSuccess }: CheckoutFormProps) {
  const orderKey = useRef(newKey());
  const [pending, setPending] = useState(false);
  const [regionId, setRegionId] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [problems, setProblems] = useState<LineProblem[]>([]);
  const [alert, setAlert] = useState("");
  const [changedLines, setChangedLines] = useState<string[]>([]);
  const [newPrices, setNewPrices] = useState<Record<string, number>>({});
  const byId = useMemo(() => new Map(products.map((p) => [p.id, p])), [products]);
  const region = regions.find((r) => r.id === regionId);

  const lineKey = (l: CartLine) => `${l.productId}|${l.colorId}|${l.size}`;
  const view = lines.map((l, index) => {
    const p = byId.get(l.productId);
    const color = p?.colors.find((c) => c.id === l.colorId);
    const price = newPrices[lineKey(l)] ?? p?.price ?? 0;
    return { l, index, p, color, price, problem: problems.find((x) => x.index === index) };
  });
  const subtotal = view.reduce((s, v) => s + (v.p ? v.price * v.l.qty : 0), 0);
  const total = subtotal + (region?.deliveryFee ?? 0);

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (pending) return;
    const f = new FormData(e.currentTarget);
    setPending(true);
    setAlert("");
    try {
      const r = await action({
        customerName: String(f.get("customerName") ?? ""),
        phone: String(f.get("phone") ?? ""),
        regionId,
        address: String(f.get("address") ?? ""),
        note: String(f.get("note") ?? ""),
        website: String(f.get("website") ?? ""),
        orderKey: orderKey.current,
        lines: view.map((v) => ({ ...v.l, seenPrice: v.price })),
      });
      if (r.ok) {
        onSuccess(r.order);
        return;
      }
      setErrors(r.error === "invalid" ? r.fieldErrors : {});
      setProblems(r.error === "unavailable" ? r.problems.filter((x) => x.reason !== "price_changed") : []);
      if (r.error === "unavailable") {
        const changed = r.problems.filter((x) => x.reason === "price_changed" && x.price !== undefined);
        if (changed.length)
          setNewPrices((m) => ({ ...m, ...Object.fromEntries(changed.map((x) => [lineKey(lines[x.index]), x.price!])) }));
        setChangedLines(changed.map((x) => lineKey(lines[x.index])));
      }
      if (r.error === "too_many") setAlert("Siz yaqinda buyurtma bergansiz. Barno tez orada qo'ng'iroq qiladi.");
      if (r.error === "unavailable")
        setAlert(
          r.problems.every((x) => x.reason === "price_changed")
            ? "Ba'zi narxlar o'zgardi. Yangi summani ko'rib, qayta yuboring."
            : "Savatdagi ba'zi abayalar tugab qoldi. Ularni olib tashlab, qayta yuboring.",
        );
      if (r.error === "invalid" && Object.keys(r.fieldErrors).length === 0) setAlert("Buyurtmani yuborib bo'lmadi.");
    } catch {
      setAlert("Internet bilan muammo bo'ldi. Qaytadan urinib ko'ring.");
    } finally {
      setPending(false);
    }
  }

  const err = (name: string) =>
    errors[name] ? (
      <p id={`${name}-error`} className="mt-1.5 text-sm text-danger">
        {errors[name]}
      </p>
    ) : null;

  return (
    <div className="grid gap-10 lg:grid-cols-[1.15fr_1fr] lg:gap-14">
      <section aria-labelledby="savatdagilar">
        <h2 id="savatdagilar" className="sr-only">
          Savatdagilar
        </h2>
        <ul className="divide-y divide-line border-y border-line">
          {view.map(({ l, index, p, color, price, problem }) => (
            <li key={`${l.productId}-${l.colorId}-${l.size}`} className="flex gap-4 py-5">
              <div className="h-28 w-22 shrink-0 overflow-hidden rounded-2xl bg-surface">
                {color?.images[0] && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={color.images[0].thumbUrl} alt="" className="h-full w-full object-contain p-1" />
                )}
              </div>
              <div className="flex flex-1 flex-col gap-1">
                {p ? (
                  <Link href={`/abaya/${p.slug}`} className="font-serif text-xl leading-tight hover:text-gold-deep">
                    {p.name}
                  </Link>
                ) : (
                  <span className="font-serif text-xl text-muted">Abaya</span>
                )}
                <span className="text-sm text-muted">
                  {color?.name ?? "—"} · {l.size}
                </span>
                {problem && <span className="text-sm font-semibold text-danger">{PROBLEM_TEXT[problem.reason]}</span>}
                {changedLines.includes(lineKey(l)) && (
                  <span className="text-sm font-semibold text-gold-deep">Narxi o&apos;zgardi: {formatSom(price)}</span>
                )}
                <div className="mt-auto flex flex-wrap items-center justify-between gap-3 pt-2">
                  <div className="flex h-10 items-center rounded-full border border-line text-sm">
                    <button
                      type="button"
                      className="h-10 w-10"
                      aria-label="Sonini kamaytirish"
                      onClick={() => onSetQty(index, l.qty - 1)}
                    >
                      −
                    </button>
                    <span className="w-6 text-center tabular-nums">{l.qty}</span>
                    <button
                      type="button"
                      className="h-10 w-10 disabled:opacity-30"
                      aria-label="Sonini oshirish"
                      disabled={l.qty >= 10}
                      onClick={() => onSetQty(index, l.qty + 1)}
                    >
                      +
                    </button>
                  </div>
                  {p && <span className="font-semibold whitespace-nowrap">{formatSom(price * l.qty)}</span>}
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setProblems((ps) =>
                      ps.filter((x) => x.index !== index).map((x) => (x.index > index ? { ...x, index: x.index - 1 } : x)),
                    );
                    onRemoveLine(index);
                  }}
                  className={`mt-1 self-start text-sm underline underline-offset-4 ${problem ? "font-semibold text-danger" : "text-muted"}`}
                >
                  Savatdan olib tashlash
                </button>
              </div>
            </li>
          ))}
        </ul>
      </section>

      <form
        onSubmit={submit}
        noValidate
        className="flex flex-col gap-5 rounded-[2rem] bg-surface p-5 sm:p-8"
        aria-labelledby="rasmiylashtirish"
      >
        <h2 id="rasmiylashtirish" className="font-serif text-3xl">
          Buyurtma berish
        </h2>
        <label className="block text-sm">
          Ismingiz
          <input
            name="customerName"
            autoComplete="name"
            required
            className={inputClass}
            aria-invalid={!!errors.customerName}
            aria-describedby={errors.customerName ? "customerName-error" : undefined}
          />
          {err("customerName")}
        </label>
        <div className="text-sm">
          <label htmlFor="phone">Telefon</label>
          <input
            id="phone"
            name="phone"
            type="tel"
            inputMode="tel"
            autoComplete="tel"
            placeholder="+998 90 123 45 67"
            required
            className={inputClass}
            aria-invalid={!!errors.phone}
            aria-describedby={errors.phone ? "phone-error" : undefined}
          />
          {err("phone")}
        </div>
        <label className="block text-sm">
          Viloyat
          <select
            name="regionId"
            required
            value={regionId}
            onChange={(e) => setRegionId(e.target.value)}
            className={`${inputClass} appearance-none`}
            aria-invalid={!!errors.regionId}
            aria-describedby={errors.regionId ? "regionId-error" : undefined}
          >
            <option value="" disabled>
              Tanlang
            </option>
            {regions.map((r) => (
              <option key={r.id} value={r.id}>
                {r.name}
              </option>
            ))}
          </select>
          {err("regionId")}
        </label>
        <label className="block text-sm">
          Manzil
          <input
            name="address"
            autoComplete="street-address"
            placeholder="Shahar/tuman, ko'cha, uy"
            required
            className={inputClass}
            aria-invalid={!!errors.address}
            aria-describedby={errors.address ? "address-error" : undefined}
          />
          {err("address")}
        </label>
        <label className="block text-sm">
          Izoh <span className="text-muted">(ixtiyoriy)</span>
          <textarea name="note" rows={2} className={`${inputClass} h-auto py-3`} />
        </label>
        <div aria-hidden="true" className="absolute -left-[9999px] h-px w-px overflow-hidden">
          <label>
            Website
            <input name="website" tabIndex={-1} autoComplete="off" defaultValue="" />
          </label>
        </div>

        <dl className="mt-2 space-y-2 border-t border-line pt-5 text-sm">
          <div className="flex justify-between">
            <dt className="text-muted">Mahsulotlar</dt>
            <dd>{formatSom(subtotal)}</dd>
          </div>
          <div className="flex justify-between text-muted">
            <dt>
              {region
                ? region.deliveryFee === 0
                  ? "Yetkazib berish: bepul"
                  : `Yetkazib berish: ${formatSom(region.deliveryFee)}`
                : "Yetkazib berish: viloyatni tanlang"}
            </dt>
          </div>
          <div className="flex justify-between pt-2 text-lg font-semibold">
            <dt>Jami</dt>
            <dd data-testid="total">{formatSom(total)}</dd>
          </div>
        </dl>

        {alert && (
          <p role="alert" className="rounded-2xl bg-danger/10 px-4 py-3 text-sm text-danger">
            {alert}
          </p>
        )}

        <button
          type="submit"
          disabled={pending || lines.length === 0}
          className="h-14 rounded-full bg-ink text-base font-semibold tracking-wide text-bg transition hover:bg-gold-deep disabled:cursor-wait disabled:bg-ink/40"
        >
          {pending ? "Yuborilmoqda…" : "Buyurtma berish"}
        </button>
        <p className="text-center text-xs text-muted">To&apos;lov — mahsulotni olganda yoki Barno bilan kelishib kartaga.</p>
      </form>
    </div>
  );
}

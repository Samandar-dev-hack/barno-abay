"use client";

import Link from "next/link";
import { useState } from "react";
import { colorAvailable, isInStock, productAvailable } from "@/lib/domain/stock";
import type { CartLine, Product } from "@/lib/domain/types";
import { formatSom } from "@/lib/format";
import { Gallery } from "./Gallery";

const SIZE_CHART = [
  ["S", "52", "150–158 sm"],
  ["M", "54", "158–165 sm"],
  ["L", "56", "165–172 sm"],
  ["XL", "58", "172–180 sm"],
];

export function ProductOptions({ product, onAdd }: { product: Product; onAdd: (line: CartLine) => void }) {
  const firstColor = product.colors.find((c) => colorAvailable(product, c.id)) ?? product.colors[0];
  const [colorId, setColorId] = useState(firstColor?.id ?? "");
  const [size, setSize] = useState<string | null>(null);
  const [qty, setQty] = useState(1);
  const [added, setAdded] = useState(false);
  const color = product.colors.find((c) => c.id === colorId) ?? firstColor;
  const available = productAvailable(product);

  const chooseColor = (id: string) => {
    setColorId(id);
    setAdded(false);
    if (size && !isInStock(product, id, size)) setSize(null);
  };

  const label = !available ? "Tugadi" : !size ? "Razmerni tanlang" : "Savatga qo'shish";

  return (
    <div className="grid gap-8 lg:grid-cols-[1.1fr_1fr] lg:gap-14">
      <Gallery key={color?.id} images={color?.images ?? []} alt={product.name} />
      <div className="flex flex-col gap-7">
        <div>
          <h1 className="font-serif text-4xl leading-tight sm:text-5xl">{product.name}</h1>
          <p className="mt-3 flex items-baseline gap-3 text-xl">
            <span className="font-semibold">{formatSom(product.price)}</span>
            {product.oldPrice && <s className="text-base text-muted">{formatSom(product.oldPrice)}</s>}
          </p>
        </div>

        <fieldset>
          <legend className="mb-3 text-xs tracking-[0.2em] text-muted uppercase">
            Rang: <span className="tracking-normal text-ink normal-case">{color?.name}</span>
          </legend>
          <div className="flex flex-wrap gap-3">
            {product.colors.map((c) => {
              const ok = colorAvailable(product, c.id);
              return (
                <label key={c.id} className="cursor-pointer" title={ok ? c.name : `${c.name} — tugadi`}>
                  <input
                    type="radio"
                    name="color"
                    value={c.id}
                    checked={c.id === colorId}
                    onChange={() => chooseColor(c.id)}
                    aria-label={ok ? c.name : `${c.name} — tugadi`}
                    className="peer sr-only"
                  />
                  <span
                    className={`relative block h-11 w-11 rounded-full border-2 border-transparent p-1 peer-checked:border-ink peer-focus-visible:outline-2 peer-focus-visible:outline-gold-deep ${ok ? "" : "opacity-40"}`}
                  >
                    <span className="block h-full w-full rounded-full border border-black/10" style={{ background: c.hex }} />
                    {!ok && <span className="absolute inset-0 m-auto h-[2px] w-9 rotate-45 bg-ink/60" />}
                  </span>
                </label>
              );
            })}
          </div>
        </fieldset>

        <fieldset>
          <legend className="mb-3 text-xs tracking-[0.2em] text-muted uppercase">Razmer</legend>
          <div className="flex flex-wrap gap-2">
            {product.sizes.map((s) => {
              const ok = isInStock(product, colorId, s);
              return (
                <label key={s} className={ok ? "cursor-pointer" : "cursor-not-allowed"}>
                  <input
                    type="radio"
                    name="size"
                    value={s}
                    checked={size === s}
                    disabled={!ok}
                    onChange={() => {
                      setSize(s);
                      setAdded(false);
                    }}
                    aria-label={ok ? s : `${s} — tugadi`}
                    className="peer sr-only"
                  />
                  <span
                    className={`flex h-11 min-w-14 items-center justify-center rounded-full border px-4 text-sm transition peer-checked:border-ink peer-checked:bg-ink peer-checked:text-bg peer-focus-visible:outline-2 peer-focus-visible:outline-gold-deep ${ok ? "border-line hover:border-ink" : "border-line/60 text-muted/60 line-through"}`}
                  >
                    {s}
                  </span>
                </label>
              );
            })}
          </div>
        </fieldset>

        <div className="flex flex-wrap items-center gap-3">
          <div className="flex h-12 items-center rounded-full border border-line">
            <button
              type="button"
              className="h-12 w-12 text-lg disabled:opacity-30"
              aria-label="Sonini kamaytirish"
              disabled={qty <= 1}
              onClick={() => setQty((q) => Math.max(1, q - 1))}
            >
              −
            </button>
            <span className="w-8 text-center tabular-nums" aria-live="polite" aria-label={`Soni: ${qty}`}>
              {qty}
            </span>
            <button
              type="button"
              className="h-12 w-12 text-lg disabled:opacity-30"
              aria-label="Sonini oshirish"
              disabled={qty >= 10}
              onClick={() => setQty((q) => Math.min(10, q + 1))}
            >
              +
            </button>
          </div>
          <button
            type="button"
            disabled={!available || !size}
            onClick={() => {
              if (!size) return;
              onAdd({ productId: product.id, colorId, size, qty });
              setAdded(true);
            }}
            className="h-12 flex-1 rounded-full bg-ink px-8 text-sm font-semibold tracking-wide text-bg transition hover:bg-gold-deep disabled:cursor-not-allowed disabled:bg-ink/30"
          >
            {label}
          </button>
        </div>
        {added && (
          <p role="status" className="-mt-3 text-sm text-muted">
            Savatga qo&apos;shildi.{" "}
            <Link href="/savat" className="font-semibold text-ink underline underline-offset-4">
              Savatga o&apos;tish →
            </Link>
          </p>
        )}

        {product.description && <p className="leading-relaxed whitespace-pre-line text-muted">{product.description}</p>}

        <details className="group rounded-2xl border border-line bg-surface px-5 py-4">
          <summary className="cursor-pointer list-none text-sm font-semibold">
            Razmer jadvali <span className="float-right transition group-open:rotate-45">+</span>
          </summary>
          <table className="mt-4 w-full text-left text-sm">
            <thead className="text-muted">
              <tr>
                <th className="py-1 font-normal">Razmer</th>
                <th className="py-1 font-normal">Raqam</th>
                <th className="py-1 font-normal">Bo&apos;y</th>
              </tr>
            </thead>
            <tbody>
              {SIZE_CHART.map((r) => (
                <tr key={r[0]} className="border-t border-line">
                  {r.map((c) => (
                    <td key={c} className="py-2">
                      {c}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
          <p className="mt-3 text-xs text-muted">Aniq o&apos;lchamni Telegram orqali so&apos;rashingiz mumkin.</p>
        </details>
      </div>
    </div>
  );
}

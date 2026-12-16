"use client";

import { useState, useTransition } from "react";
import { saveRegionsAction } from "@/app/admin/(panel)/yetkazish/actions";
import type { Region } from "@/lib/domain/types";

export function RegionsForm({ regions }: { regions: Region[] }) {
  const [fees, setFees] = useState(() => Object.fromEntries(regions.map((r) => [r.id, String(r.deliveryFee)])));
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(null);
  const [pending, start] = useTransition();

  return (
    <form
      className="mt-6 rounded-[2rem] bg-surface p-5 sm:p-7"
      onSubmit={(e) => {
        e.preventDefault();
        start(async () => {
          const r = await saveRegionsAction(
            regions.map((x) => ({ ...x, deliveryFee: Number(fees[x.id].replace(/\s/g, "") || "NaN") })),
          );
          setMessage(r.ok ? { ok: true, text: "Saqlandi" } : { ok: false, text: r.error });
        });
      }}
    >
      <ul className="divide-y divide-line">
        {regions.map((r) => (
          <li key={r.id} className="flex items-center justify-between gap-4 py-2">
            <label htmlFor={`fee-${r.id}`} className="text-sm">
              {r.name}
            </label>
            <span className="flex items-center gap-2">
              <input
                id={`fee-${r.id}`}
                inputMode="numeric"
                value={fees[r.id]}
                onChange={(e) => {
                  setFees((f) => ({ ...f, [r.id]: e.target.value }));
                  setMessage(null);
                }}
                className="h-11 w-32 rounded-2xl border border-line bg-bg px-3 text-right tabular-nums outline-none focus:border-ink"
              />
              <span className="w-10 text-sm text-muted">so&apos;m</span>
            </span>
          </li>
        ))}
      </ul>
      <p className="mt-3 text-xs text-muted">0 yozilsa — yetkazib berish bepul.</p>
      <div className="mt-5 flex items-center gap-4">
        <button
          type="submit"
          disabled={pending}
          className="h-12 rounded-full bg-ink px-8 text-sm font-semibold text-bg disabled:opacity-50"
        >
          Saqlash
        </button>
        {message && (
          <span role="status" className={`text-sm ${message.ok ? "text-muted" : "text-danger"}`}>
            {message.text}
          </span>
        )}
      </div>
    </form>
  );
}

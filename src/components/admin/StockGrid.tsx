"use client";

import type { StockCell } from "@/lib/domain/types";

type Props = {
  colors: { id: string; name: string; hex: string }[];
  sizes: string[];
  value: StockCell[];
  onChange: (cells: StockCell[]) => void;
};

export function StockGrid({ colors, sizes, value, onChange }: Props) {
  const cell = (colorId: string, size: string) => value.find((c) => c.colorId === colorId && c.size === size);

  if (colors.length === 0 || sizes.length === 0) return <p className="text-sm text-muted">Avval rang va razmer qo&apos;shing.</p>;

  return (
    <div className="no-scrollbar -mx-4 overflow-x-auto px-4">
      <table className="w-full min-w-max border-separate border-spacing-0 text-sm">
        <thead>
          <tr>
            <th className="sticky left-0 z-10 bg-surface py-2 pr-3 text-left font-normal text-muted">Rang</th>
            {sizes.map((s) => (
              <th key={s} className="px-2 py-2 text-center font-semibold">
                {s}
              </th>
            ))}
            <th />
          </tr>
        </thead>
        <tbody>
          {colors.map((c) => (
            <tr key={c.id}>
              <th scope="row" className="sticky left-0 z-10 border-t border-line bg-surface py-2 pr-3 text-left font-normal">
                <span className="flex items-center gap-2 whitespace-nowrap">
                  <span className="h-4 w-4 rounded-full border border-black/10" style={{ background: c.hex }} />
                  {c.name || "Nomsiz rang"}
                </span>
              </th>
              {sizes.map((s) => {
                const on = cell(c.id, s)?.inStock ?? true;
                return (
                  <td key={s} className="border-t border-line px-1 py-1 text-center">
                    <label className="inline-flex h-11 w-11 cursor-pointer items-center justify-center rounded-xl hover:bg-line/40">
                      <input
                        type="checkbox"
                        checked={on}
                        aria-label={`${c.name} ${s}`}
                        onChange={() =>
                          onChange(value.map((x) => (x.colorId === c.id && x.size === s ? { ...x, inStock: !x.inStock } : x)))
                        }
                        className="h-5 w-5 accent-ink"
                      />
                    </label>
                  </td>
                );
              })}
              <td className="border-t border-line pl-2">
                <button
                  type="button"
                  aria-label={`${c.name}: rang tugadi`}
                  onClick={() => onChange(value.map((x) => (x.colorId === c.id ? { ...x, inStock: false } : x)))}
                  className="h-9 rounded-full border border-line px-3 text-xs whitespace-nowrap text-muted hover:border-ink hover:text-ink"
                >
                  Rang tugadi
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <p className="mt-2 text-xs text-muted">
        Belgi bor — sotuvda. Belgini olib tashlasangiz, saytda shu razmer &quot;tugadi&quot; bo&apos;ladi.
      </p>
    </div>
  );
}

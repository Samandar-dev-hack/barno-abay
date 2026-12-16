"use client";

import { useState } from "react";
import type { ImageRef, ProductColor } from "@/lib/domain/types";
import { SEED_PALETTE } from "@/lib/store/seed";

type Upload = { key: string; name: string; error: string | null };

type Props = {
  color: ProductColor;
  onChange: (c: ProductColor) => void;
  onRemove: () => void;
  upload: (file: File) => Promise<ImageRef>;
};

function move<T>(list: T[], from: number, to: number): T[] {
  if (to < 0 || to >= list.length) return list;
  const next = [...list];
  const [x] = next.splice(from, 1);
  next.splice(to, 0, x);
  return next;
}

export function ColorEditor({ color, onChange, onRemove, upload }: Props) {
  const [uploads, setUploads] = useState<Upload[]>([]);
  const label = color.name || "Yangi";

  async function addFiles(files: FileList | null) {
    if (!files?.length) return;
    const list = Array.from(files);
    const started = list.map((f, i) => ({ key: `${Date.now()}-${i}-${f.name}`, name: f.name, error: null }));
    setUploads((u) => [...u, ...started]);
    let images = color.images;
    for (const [i, file] of list.entries()) {
      const key = started[i].key;
      try {
        const ref = await upload(file);
        images = [...images, ref];
        onChange({ ...color, images });
        setUploads((u) => u.filter((x) => x.key !== key));
      } catch (e) {
        const message = e instanceof Error ? e.message : "Yuklab bo'lmadi";
        setUploads((u) => u.map((x) => (x.key === key ? { ...x, error: message } : x)));
      }
    }
  }

  return (
    <div className="rounded-3xl border border-line bg-bg p-4">
      <div className="flex flex-wrap items-end gap-3">
        <label className="min-w-40 flex-1 text-sm">
          Rang nomi
          <input
            value={color.name}
            onChange={(e) => onChange({ ...color, name: e.target.value })}
            placeholder="Masalan: Qora"
            className="mt-1.5 block h-11 w-full rounded-2xl border border-line bg-surface px-4 outline-none focus:border-ink"
          />
        </label>
        <button
          type="button"
          onClick={onRemove}
          aria-label={`${label} rangini o'chirish`}
          className="h-11 rounded-full border border-line px-4 text-sm text-danger hover:border-danger"
        >
          O&apos;chirish
        </button>
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-2" role="group" aria-label={`${label}: rang tanlash`}>
        {SEED_PALETTE.map((p) => (
          <button
            key={p.hex}
            type="button"
            title={p.name}
            aria-label={p.name}
            aria-pressed={color.hex.toLowerCase() === p.hex.toLowerCase()}
            onClick={() => onChange({ ...color, hex: p.hex, name: color.name || p.name })}
            className="h-9 w-9 rounded-full border-2 border-transparent p-0.5 aria-pressed:border-ink"
          >
            <span className="block h-full w-full rounded-full border border-black/10" style={{ background: p.hex }} />
          </button>
        ))}
        <label className="flex h-9 items-center gap-2 rounded-full border border-line px-3 text-xs text-muted">
          Boshqa
          <input
            type="color"
            value={color.hex}
            onChange={(e) => onChange({ ...color, hex: e.target.value.toUpperCase() })}
            className="h-6 w-6 cursor-pointer border-0 bg-transparent p-0"
          />
        </label>
      </div>

      <div className="mt-4 grid grid-cols-3 gap-2 sm:grid-cols-5">
        {color.images.map((img, i) => (
          <div key={img.url} className="relative overflow-hidden rounded-2xl border border-line bg-surface">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={img.thumbUrl} alt={`${label}, ${i + 1}-rasm`} className="aspect-[4/5] w-full object-contain" />
            {i === 0 && (
              <span className="absolute top-1.5 left-1.5 rounded-full bg-ink px-2 py-0.5 text-[10px] text-bg">Asosiy</span>
            )}
            <div className="absolute inset-x-0 bottom-0 flex justify-between bg-surface/90 text-sm">
              <button
                type="button"
                className="h-9 flex-1 disabled:opacity-30"
                aria-label={`${i + 1}-rasmni oldinga surish`}
                disabled={i === 0}
                onClick={() => onChange({ ...color, images: move(color.images, i, i - 1) })}
              >
                ←
              </button>
              <button
                type="button"
                className="h-9 flex-1 text-danger"
                aria-label={`${i + 1}-rasmni o'chirish`}
                onClick={() => onChange({ ...color, images: color.images.filter((_, n) => n !== i) })}
              >
                ×
              </button>
              <button
                type="button"
                className="h-9 flex-1 disabled:opacity-30"
                aria-label={`${i + 1}-rasmni orqaga surish`}
                disabled={i === color.images.length - 1}
                onClick={() => onChange({ ...color, images: move(color.images, i, i + 1) })}
              >
                →
              </button>
            </div>
          </div>
        ))}
        <label className="flex aspect-[4/5] cursor-pointer flex-col items-center justify-center gap-1 rounded-2xl border-2 border-dashed border-line text-center text-xs text-muted hover:border-ink hover:text-ink">
          <span className="text-2xl leading-none">+</span>
          Rasm qo&apos;shish
          <input
            type="file"
            accept="image/*"
            multiple
            className="sr-only"
            onChange={(e) => {
              void addFiles(e.target.files);
              e.target.value = "";
            }}
          />
        </label>
      </div>
      {uploads.length > 0 && (
        <ul className="mt-3 space-y-1 text-xs" aria-live="polite">
          {uploads.map((u) => (
            <li key={u.key} className={u.error ? "text-danger" : "text-muted"}>
              {u.name}: {u.error ?? "yuklanmoqda…"}
              {u.error && (
                <button
                  type="button"
                  className="ml-2 underline"
                  onClick={() => setUploads((list) => list.filter((x) => x.key !== u.key))}
                >
                  yopish
                </button>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

"use client";

import { useRef, useState } from "react";
import { fullStockGrid } from "@/lib/domain/stock";
import type { Category, ImageRef, Product, ProductColor, ProductInput, StockCell } from "@/lib/domain/types";
import { fieldErrors, productInputSchema } from "@/lib/domain/validation";
import { ColorEditor } from "./ColorEditor";
import type { StudioTools } from "./StudioPhotoPanel";
import { StockGrid } from "./StockGrid";

export type SaveResult = { ok: true; id: string } | { ok: false; fieldErrors: Record<string, string> };

export type ProductFormProps = {
  product: Product | null;
  categories: Category[];
  onSave: (input: ProductInput, id?: string) => Promise<SaveResult>;
  upload: (file: File) => Promise<ImageRef>;
  onSaved?: (id: string) => void;
  makeRailImage?: (source: Blob | string, options?: RailOptions) => Promise<string>;
  studio?: StudioTools;
  footer?: React.ReactNode;
};

export type RailOptions = { hanger?: boolean };

const SIZE_PRESETS = [
  ["S", "M", "L", "XL"],
  ["52", "54", "56", "58"],
];

const field = "mt-1.5 block h-12 w-full rounded-2xl border border-line bg-surface px-4 text-base outline-none focus:border-ink";

function newId() {
  return crypto.randomUUID();
}

function toInt(v: string): number | null {
  const digits = v.replace(/\D/g, "");
  return digits ? Number(digits) : null;
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="rounded-[2rem] bg-surface p-5 sm:p-7">
      <h2 className="mb-4 font-serif text-2xl">{title}</h2>
      {children}
    </section>
  );
}

export function ProductForm({ product, categories, onSave, upload, onSaved, makeRailImage, studio, footer }: ProductFormProps) {
  const [name, setName] = useState(product?.name ?? "");
  const [description, setDescription] = useState(product?.description ?? "");
  const [price, setPrice] = useState(product ? String(product.price) : "");
  const [oldPrice, setOldPrice] = useState(product?.oldPrice ? String(product.oldPrice) : "");
  const [categoryId, setCategoryId] = useState(product?.categoryId ?? "");
  const [sizes, setSizes] = useState<string[]>(product?.sizes ?? ["S", "M", "L", "XL"]);
  const [colors, setColors] = useState<ProductColor[]>(product?.colors ?? []);
  const [stock, setStock] = useState<StockCell[]>(product?.stock ?? []);
  const [onRail, setOnRail] = useState(product?.onRail ?? true);
  const [isVisible, setIsVisible] = useState(product?.isVisible ?? true);
  const [newSize, setNewSize] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [status, setStatus] = useState<"idle" | "saving" | "saved">("idle");
  const [railImage, setRailImage] = useState<string | null>(product?.railImage ?? null);
  const [rail, setRail] = useState({ busy: false, error: "" });
  const railWanted = useRef(!product?.railImage);

  async function buildRail(source: Blob | string, options?: RailOptions) {
    if (!makeRailImage) return;
    railWanted.current = false;
    setRail({ busy: true, error: "" });
    try {
      setRailImage(await makeRailImage(source, options));
      setRail({ busy: false, error: "" });
    } catch (e) {
      setRail({ busy: false, error: e instanceof Error ? e.message : "Rels rasmini yaratib bo'lmadi" });
    }
  }

  const grid = fullStockGrid(colors, sizes, stock);

  const updateSizes = (next: string[]) => {
    setSizes(next);
    setStatus("idle");
  };
  const addSize = () => {
    const s = newSize.trim().toUpperCase();
    if (s && !sizes.includes(s)) updateSizes([...sizes, s]);
    setNewSize("");
  };

  async function save() {
    const input = {
      name,
      description,
      nameRu: product?.nameRu ?? null,
      descriptionRu: product?.descriptionRu ?? null,
      price: toInt(price) ?? Number.NaN,
      oldPrice: toInt(oldPrice),
      categoryId: categoryId || null,
      sizes,
      colors,
      stock: grid,
      onRail,
      railImage,
      isVisible,
      sort: product?.sort ?? 0,
    };
    const parsed = productInputSchema.safeParse(input);
    if (!parsed.success) {
      setErrors(fieldErrors(parsed.error.issues));
      return;
    }
    setErrors({});
    setStatus("saving");
    try {
      const r = await onSave(parsed.data as ProductInput, product?.id);
      if (!r.ok) {
        setErrors(r.fieldErrors);
        setStatus("idle");
        return;
      }
      setStatus("saved");
      onSaved?.(r.id);
    } catch {
      setErrors({ form: "Saqlab bo'lmadi. Internetni tekshirib, qayta urinib ko'ring." });
      setStatus("idle");
    }
  }

  const messages = [...new Set(Object.values(errors))];
  const err = (k: string) => (errors[k] ? <p className="mt-1.5 text-sm text-danger">{errors[k]}</p> : null);

  return (
    <form
      noValidate
      onSubmit={(e) => {
        e.preventDefault();
        void save();
      }}
      onChange={() => status === "saved" && setStatus("idle")}
      className="flex flex-col gap-5"
    >
      <Section title="Asosiy">
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="text-sm sm:col-span-2">
            Nomi
            <input value={name} onChange={(e) => setName(e.target.value)} className={field} placeholder="Qora Dubay abaya" />
            {err("name")}
          </label>
          <label className="text-sm">
            Narx (so&apos;m)
            <input
              value={price}
              onChange={(e) => setPrice(e.target.value)}
              inputMode="numeric"
              className={field}
              placeholder="450000"
            />
            {err("price")}
          </label>
          <label className="text-sm">
            Eski narx (skidka uchun)
            <input
              value={oldPrice}
              onChange={(e) => setOldPrice(e.target.value)}
              inputMode="numeric"
              className={field}
              placeholder="ixtiyoriy"
            />
            {err("oldPrice")}
          </label>
          <label className="text-sm sm:col-span-2">
            Turkum
            <select value={categoryId} onChange={(e) => setCategoryId(e.target.value)} className={field}>
              <option value="">Turkumsiz</option>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </label>
          <label className="text-sm sm:col-span-2">
            Ta&apos;rif
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={4}
              className={`${field} h-auto py-3`}
              placeholder="Mato, bichim, qachon kiyiladi…"
            />
          </label>
        </div>
      </Section>

      <Section title="Razmerlar">
        <div className="flex flex-wrap gap-2">
          {sizes.map((s) => (
            <span key={s} className="flex h-10 items-center gap-1 rounded-full bg-bg pr-1 pl-4 text-sm">
              {s}
              <button
                type="button"
                aria-label={`${s} razmerini o'chirish`}
                onClick={() => updateSizes(sizes.filter((x) => x !== s))}
                className="h-8 w-8 rounded-full text-muted hover:bg-line hover:text-ink"
              >
                ×
              </button>
            </span>
          ))}
        </div>
        <div className="mt-3 flex gap-2">
          <label className="sr-only" htmlFor="new-size">
            Yangi razmer
          </label>
          <input
            id="new-size"
            value={newSize}
            onChange={(e) => setNewSize(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                addSize();
              }
            }}
            placeholder="Masalan: XXL yoki 60"
            className={`${field} mt-0 h-11 flex-1`}
          />
          <button
            type="button"
            onClick={addSize}
            aria-label="Razmer qo'shish"
            className="h-11 rounded-full bg-ink px-5 text-sm text-bg"
          >
            Qo&apos;shish
          </button>
        </div>
        <div className="mt-3 flex flex-wrap gap-2 text-xs">
          {SIZE_PRESETS.map((p) => (
            <button
              key={p.join()}
              type="button"
              onClick={() => updateSizes(p)}
              className="h-9 rounded-full border border-line px-3 text-muted hover:border-ink hover:text-ink"
            >
              {p.join(" ")}
            </button>
          ))}
        </div>
        {err("sizes")}
      </Section>

      <Section title="Ranglar va rasmlar">
        <div className="flex flex-col gap-4">
          {colors.map((c, i) => (
            <ColorEditor
              key={c.id}
              color={c}
              upload={upload}
              onChange={(next) => setColors((list) => list.map((x) => (x.id === next.id ? next : x)))}
              onRemove={() => setColors((list) => list.filter((_, n) => n !== i))}
              onAddImage={(ref, file) => {
                setColors((list) => list.map((x) => (x.id === c.id ? { ...x, images: [...x.images, ref] } : x)));
                if (i === 0 && railWanted.current) void buildRail(file);
              }}
              studio={studio}
              onStudioImage={(ref, file) => {
                setColors((list) => list.map((x) => (x.id === c.id ? { ...x, images: [ref, ...x.images] } : x)));
                setStatus("idle");
                if (i === 0) void buildRail(file, { hanger: false });
              }}
            />
          ))}
        </div>
        <button
          type="button"
          aria-label="Rang qo'shish"
          onClick={() => setColors((list) => [...list, { id: newId(), name: "", hex: "#1C1A19", images: [] }])}
          className="mt-4 h-11 rounded-full border border-ink px-5 text-sm font-semibold"
        >
          + Rang qo&apos;shish
        </button>
        {err("colors")}
      </Section>

      <Section title="Bor / tugadi">
        <StockGrid colors={colors} sizes={sizes} value={grid} onChange={setStock} />
      </Section>

      <Section title="Relsdagi ko'rinish">
        <div className="flex flex-col gap-4 sm:flex-row">
          <div className="relative flex h-64 w-full shrink-0 justify-center overflow-hidden rounded-2xl bg-white sm:w-44">
            <span className="absolute inset-x-0 top-[13px] h-[3px] bg-gradient-to-b from-[#e9e9e9] via-[#b8b8b8] to-[#8f8f8f]" />
            {railImage ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={railImage} alt="Relsdagi ko'rinish" className="relative mt-1 h-[calc(100%-8px)] w-auto object-contain" />
            ) : (
              <p className="relative m-auto px-4 text-center text-xs text-muted">
                Birinchi rasm yuklanganda AI fonni olib tashlab, abayani ilgichga osib beradi
              </p>
            )}
          </div>
          <div className="flex flex-col gap-2 text-sm">
            {rail.busy && (
              <p role="status" className="text-muted">
                AI fonni olib tashlayapti… (birinchi marta 10–20 soniya)
              </p>
            )}
            {rail.error && <p className="text-danger">{rail.error}</p>}
            <button
              type="button"
              disabled={rail.busy || !colors[0]?.images[0] || !makeRailImage}
              onClick={() => {
                const first = colors[0]?.images[0];
                if (first) void buildRail(first.url);
              }}
              className="h-11 rounded-full border border-ink px-5 font-semibold disabled:opacity-40"
            >
              Asosiy rasmdan yaratish
            </button>
            <label
              className={`flex h-11 cursor-pointer items-center justify-center rounded-full border border-line px-5 ${rail.busy || !makeRailImage ? "pointer-events-none opacity-40" : ""}`}
            >
              Boshqa rasmdan yaratish
              <input
                type="file"
                accept="image/*"
                className="sr-only"
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  if (f) void buildRail(f);
                  e.target.value = "";
                }}
              />
            </label>
            {railImage && (
              <button
                type="button"
                onClick={() => setRailImage(null)}
                aria-label="Rels rasmini olib tashlash"
                className="h-11 rounded-full px-5 text-danger underline underline-offset-4"
              >
                Olib tashlash
              </button>
            )}
            <p className="text-xs text-muted">
              Eng yaxshi natija: abaya bir xil rangli devor fonida, butun bo&apos;yi bilan ko&apos;ringan rasm.
            </p>
          </div>
        </div>
      </Section>

      <Section title="Ko'rinish">
        <div className="flex flex-col gap-3 text-sm">
          <label className="flex min-h-11 items-center gap-3">
            <input
              type="checkbox"
              checked={onRail}
              onChange={(e) => setOnRail(e.target.checked)}
              className="h-5 w-5 accent-ink"
            />
            Bosh sahifadagi relsda ko&apos;rsatish
          </label>
          <label className="flex min-h-11 items-center gap-3">
            <input
              type="checkbox"
              checked={!isVisible}
              onChange={(e) => setIsVisible(!e.target.checked)}
              className="h-5 w-5 accent-ink"
            />
            Saytdan yashirish
          </label>
        </div>
      </Section>

      {messages.length > 0 && (
        <ul role="alert" className="space-y-1 rounded-2xl bg-danger/10 px-5 py-4 text-sm text-danger">
          {messages.map((m) => (
            <li key={m}>{m}</li>
          ))}
        </ul>
      )}

      <div className="sticky bottom-20 z-30 flex items-center gap-4 rounded-full bg-ink/95 p-2 pl-6 text-bg shadow-lg backdrop-blur md:bottom-4">
        <span className="flex-1 text-sm" role="status">
          {status === "saved"
            ? "Saqlandi"
            : status === "saving"
              ? "Saqlanmoqda…"
              : product
                ? "O'zgarishlarni saqlang"
                : "Yangi abaya"}
        </span>
        <button
          type="submit"
          disabled={status === "saving"}
          className="h-12 rounded-full bg-bg px-8 text-sm font-semibold text-ink disabled:opacity-60"
        >
          Saqlash
        </button>
      </div>
      {footer}
    </form>
  );
}

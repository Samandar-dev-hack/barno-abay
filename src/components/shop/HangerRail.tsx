"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { mainImage } from "@/lib/domain/stock";
import type { Product } from "@/lib/domain/types";
import { formatSom } from "@/lib/format";

function isCutout(url: string) {
  return /\.(svg|png)(\?|$)/i.test(url);
}

function Hook() {
  return (
    <svg className="mx-auto block h-12 w-16 text-muted" viewBox="0 0 64 48" fill="none" aria-hidden="true">
      <path d="M32 2c-5 0-8 3-8 7" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
      <path d="M24 9c0 5 8 6 8 12v4" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
      <path d="M6 44 32 25l26 19" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function HangerRail({ products }: { products: Product[] }) {
  const scroller = useRef<HTMLUListElement>(null);
  const drag = useRef<{ x: number; left: number; moved: boolean } | null>(null);
  const [progress, setProgress] = useState(0);
  const [edges, setEdges] = useState({ start: true, end: false });

  useEffect(() => {
    const el = scroller.current;
    if (!el) return;
    const update = () => {
      const max = el.scrollWidth - el.clientWidth;
      setProgress(max > 0 ? el.scrollLeft / max : 0);
      setEdges({ start: el.scrollLeft <= 2, end: el.scrollLeft >= max - 2 });
    };
    update();
    el.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      el.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, []);

  const scrollBy = (dir: 1 | -1) => {
    const el = scroller.current;
    if (el) el.scrollBy({ left: dir * el.clientWidth * 0.7, behavior: "smooth" });
  };

  return (
    <div className="relative">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-[22px] z-10 h-[3px] rounded-full bg-gradient-to-r from-[#c9bfae] via-[#efe8dc] to-[#b9ad99] shadow-[0_1px_2px_rgba(0,0,0,0.15)]"
      />
      <ul
        ref={scroller}
        aria-label="Relsdagi abayalar"
        className="no-scrollbar relative flex cursor-grab snap-x snap-proximity gap-2 overflow-x-auto px-[6vw] pb-6 select-none active:cursor-grabbing sm:gap-4"
        onPointerDown={(e) => {
          if (e.pointerType !== "mouse" || !scroller.current) return;
          drag.current = { x: e.clientX, left: scroller.current.scrollLeft, moved: false };
        }}
        onPointerMove={(e) => {
          const d = drag.current;
          if (!d || !scroller.current) return;
          const dx = e.clientX - d.x;
          if (Math.abs(dx) > 4) d.moved = true;
          scroller.current.scrollLeft = d.left - dx;
        }}
        onPointerUp={() => {
          setTimeout(() => (drag.current = null), 0);
        }}
        onPointerLeave={() => {
          drag.current = null;
        }}
        onClickCapture={(e) => {
          if (drag.current?.moved) {
            e.preventDefault();
            e.stopPropagation();
          }
        }}
      >
        {products.map((p, i) => {
          const src = p.railImage ?? mainImage(p)?.thumbUrl ?? "";
          const cutout = isCutout(src);
          return (
            <li key={p.id} className="hang-item w-[40vw] max-w-[220px] shrink-0 snap-center sm:w-[18vw] lg:w-[13vw]">
              <Link
                href={`/abaya/${p.slug}`}
                aria-label={`${p.name}, ${formatSom(p.price)}`}
                className="block rounded-2xl outline-offset-4"
                draggable={false}
              >
                <div className="hang relative" style={{ animationDelay: `${(i % 5) * 40}ms` }}>
                  <Hook />
                  <div className="absolute top-9 left-[58%] z-20 flex flex-col items-center" aria-hidden="true">
                    <span className="h-5 w-px bg-muted/60" />
                    <span className="-mt-px rotate-6 rounded-[3px] border border-line bg-surface px-2 py-1 text-[11px] font-semibold tracking-wide whitespace-nowrap text-ink shadow-sm">
                      {formatSom(p.price)}
                    </span>
                  </div>
                  {src && (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={src}
                      alt={p.name}
                      draggable={false}
                      loading={i < 6 ? "eager" : "lazy"}
                      className={
                        cutout
                          ? "-mt-3 aspect-[3/5] w-full object-contain drop-shadow-[0_18px_18px_rgba(40,30,20,0.18)]"
                          : "-mt-1 aspect-[3/5] w-full rounded-t-[45%] rounded-b-md object-cover shadow-[0_18px_30px_-12px_rgba(40,30,20,0.35)]"
                      }
                    />
                  )}
                </div>
              </Link>
            </li>
          );
        })}
      </ul>
      <div className="mx-auto mt-2 flex max-w-7xl items-center justify-center gap-4 px-4">
        <button
          type="button"
          onClick={() => scrollBy(-1)}
          disabled={edges.start}
          aria-label="Oldingi abayalar"
          className="hidden h-11 w-11 items-center justify-center rounded-full border border-line text-muted transition hover:border-ink hover:text-ink disabled:opacity-30 md:flex"
        >
          ←
        </button>
        <div className="h-[2px] w-32 overflow-hidden rounded-full bg-line" aria-hidden="true">
          <div
            className="h-full w-1/3 rounded-full bg-ink transition-transform"
            style={{ transform: `translateX(${progress * 200}%)` }}
          />
        </div>
        <button
          type="button"
          onClick={() => scrollBy(1)}
          disabled={edges.end}
          aria-label="Keyingi abayalar"
          className="hidden h-11 w-11 items-center justify-center rounded-full border border-line text-muted transition hover:border-ink hover:text-ink disabled:opacity-30 md:flex"
        >
          →
        </button>
      </div>
    </div>
  );
}

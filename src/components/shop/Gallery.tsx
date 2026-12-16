"use client";

import { useRef, useState } from "react";
import type { ImageRef } from "@/lib/domain/types";

export function Gallery({ images, alt }: { images: ImageRef[]; alt: string }) {
  const track = useRef<HTMLDivElement>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const [active, setActive] = useState(0);
  const goTo = (i: number) => {
    const el = track.current;
    if (!el) return;
    el.scrollTo?.({ left: el.clientWidth * i, behavior: "smooth" });
    setActive(i);
  };

  return (
    <div className="flex flex-col gap-3">
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-b from-surface to-[#f3ede4]">
        <div
          ref={track}
          className="no-scrollbar flex snap-x snap-mandatory overflow-x-auto"
          onScroll={(e) => {
            const el = e.currentTarget;
            setActive(Math.round(el.scrollLeft / Math.max(1, el.clientWidth)));
          }}
        >
          {images.map((img, i) => (
            <button
              key={img.url + i}
              type="button"
              className="w-full shrink-0 snap-center cursor-zoom-in"
              onClick={() => dialog.current?.showModal?.()}
              aria-label={`${alt}, rasmni kattalashtirish`}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={img.url}
                alt={`${alt} — ${i + 1}-rasm`}
                className="aspect-[4/5] max-h-[72svh] w-full object-contain"
                loading={i === 0 ? "eager" : "lazy"}
              />
            </button>
          ))}
        </div>
        {images.length > 1 && (
          <div className="absolute inset-x-0 bottom-3 flex justify-center gap-1.5" aria-hidden="true">
            {images.map((img, i) => (
              <span
                key={img.url + i}
                className={`h-1.5 rounded-full transition-all ${i === active ? "w-5 bg-ink" : "w-1.5 bg-ink/25"}`}
              />
            ))}
          </div>
        )}
      </div>
      {images.length > 1 && (
        <div className="flex gap-2">
          {images.map((img, i) => (
            <button
              key={img.url + i}
              type="button"
              onClick={() => goTo(i)}
              aria-label={`${i + 1}-rasmni ko'rsatish`}
              aria-current={i === active}
              className={`h-20 w-16 overflow-hidden rounded-xl border bg-surface ${i === active ? "border-ink" : "border-line"}`}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={img.thumbUrl} alt="" className="h-full w-full object-contain" loading="lazy" />
            </button>
          ))}
        </div>
      )}
      <dialog
        ref={dialog}
        className="m-auto h-[92vh] w-[94vw] max-w-4xl rounded-3xl bg-surface p-0 backdrop:bg-ink/70"
        onClick={(e) => {
          if (e.target === dialog.current) dialog.current?.close();
        }}
      >
        <div className="relative h-full w-full">
          <button
            type="button"
            onClick={() => dialog.current?.close()}
            className="absolute top-3 right-3 z-10 flex h-11 w-11 items-center justify-center rounded-full bg-bg text-xl"
            aria-label="Yopish"
          >
            ×
          </button>
          {images[active] && (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={images[active].url} alt="" className="h-full w-full object-contain p-4" />
          )}
        </div>
      </dialog>
    </div>
  );
}

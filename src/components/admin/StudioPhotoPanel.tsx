"use client";

import { useState } from "react";
import type { StudioModelRef } from "@/lib/ai/studio-models";
import type { ImageRef } from "@/lib/domain/types";

export type StudioModel = StudioModelRef;

export type StudioTools = {
  models: StudioModel[];
  make: (sourceUrl: string, modelUrl: string | null) => Promise<string>;
};

type Props = StudioTools & {
  source: ImageRef;
  upload: (file: File) => Promise<ImageRef>;
  onAccept: (ref: ImageRef, file: File) => void;
  onClose: () => void;
};

async function dataUrlToFile(dataUrl: string) {
  const blob = await (await fetch(dataUrl)).blob();
  const ext = blob.type === "image/png" ? "png" : blob.type === "image/webp" ? "webp" : "jpg";
  return new File([blob], `ai.${ext}`, { type: blob.type || "image/jpeg" });
}

export function StudioPhotoPanel({ models, make, source, upload, onAccept, onClose }: Props) {
  const [modelId, setModelId] = useState<string | null>(models[0]?.id ?? null);
  const [result, setResult] = useState<string | null>(null);
  const [state, setState] = useState<{ busy: "make" | "save" | null; error: string }>({ busy: null, error: "" });
  const model = models.find((m) => m.id === modelId) ?? null;

  async function run() {
    setState({ busy: "make", error: "" });
    try {
      setResult(await make(source.url, model?.url ?? null));
      setState({ busy: null, error: "" });
    } catch (e) {
      setState({ busy: null, error: e instanceof Error ? e.message : "AI rasm yarata olmadi" });
    }
  }

  async function accept() {
    if (!result) return;
    setState({ busy: "save", error: "" });
    try {
      const file = await dataUrlToFile(result);
      onAccept(await upload(file), file);
    } catch (e) {
      setState({ busy: null, error: e instanceof Error ? e.message : "Yuklab bo'lmadi" });
    }
  }

  const busy = state.busy !== null;

  return (
    <div role="dialog" aria-label="AI bilan chiroyli qilish" className="mt-4 rounded-3xl border border-ink/20 bg-surface p-4">
      <div className="flex items-center justify-between gap-3">
        <h3 className="font-serif text-xl">AI bilan chiroyli qilish</h3>
        <button type="button" onClick={onClose} disabled={busy} className="h-9 rounded-full px-3 text-sm text-muted underline">
          Yopish
        </button>
      </div>

      <p className="mt-3 text-sm">Model</p>
      <div className="mt-2 flex gap-2 overflow-x-auto pb-1" role="group" aria-label="Model tanlash">
        {models.map((m) => (
          <button
            key={m.id}
            type="button"
            aria-pressed={m.id === modelId}
            aria-label={m.name}
            title={m.name}
            disabled={busy}
            onClick={() => setModelId(m.id)}
            className="w-20 shrink-0 overflow-hidden rounded-2xl border-2 border-transparent bg-white aria-pressed:border-ink"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={m.thumbUrl} alt="" className="aspect-[3/4] w-full object-contain" />
            <span className="block truncate px-1 py-0.5 text-[10px]">{m.name}</span>
          </button>
        ))}
        <button
          type="button"
          aria-pressed={modelId === null}
          disabled={busy}
          onClick={() => setModelId(null)}
          className="flex aspect-[3/4] w-20 shrink-0 items-center justify-center rounded-2xl border-2 border-dashed border-line px-1 text-center text-[11px] text-muted aria-pressed:border-ink aria-pressed:text-ink"
        >
          Modelsiz
        </button>
      </div>

      <div className="mt-4 grid grid-cols-2 gap-3">
        <figure>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={source.thumbUrl} alt="Asl rasm" className="aspect-[3/4] w-full rounded-2xl bg-bg object-contain" />
          <figcaption className="mt-1 text-center text-xs text-muted">Asl rasm</figcaption>
        </figure>
        <figure>
          {result ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={result} alt="AI rasm" className="aspect-[3/4] w-full rounded-2xl bg-bg object-contain" />
          ) : (
            <div className="flex aspect-[3/4] w-full items-center justify-center rounded-2xl bg-bg px-3 text-center text-xs text-muted">
              {state.busy === "make" ? "AI chizyapti… (10–30 soniya)" : "Natija shu yerda chiqadi"}
            </div>
          )}
          <figcaption className="mt-1 text-center text-xs text-muted">AI rasm</figcaption>
        </figure>
      </div>

      {state.error && (
        <p role="alert" className="mt-3 text-sm text-danger">
          {state.error}
        </p>
      )}

      <div className="mt-4 flex flex-wrap gap-2">
        {result ? (
          <>
            <button
              type="button"
              onClick={() => void accept()}
              disabled={busy}
              className="h-11 flex-1 rounded-full bg-ink px-5 text-sm font-semibold text-bg disabled:opacity-50"
            >
              {state.busy === "save" ? "Saqlanmoqda…" : "Qabul qilish"}
            </button>
            <button
              type="button"
              onClick={() => void run()}
              disabled={busy}
              className="h-11 rounded-full border border-ink px-5 text-sm disabled:opacity-50"
            >
              {state.busy === "make" ? "AI chizyapti…" : "Qayta urinish"}
            </button>
          </>
        ) : (
          <button
            type="button"
            onClick={() => void run()}
            disabled={busy}
            className="h-11 flex-1 rounded-full bg-ink px-5 text-sm font-semibold text-bg disabled:opacity-50"
          >
            {state.busy === "make" ? "AI chizyapti…" : "Chiroyli qilish"}
          </button>
        )}
      </div>
      <p className="mt-3 text-xs text-muted">
        Natijani diqqat bilan solishtiring: naqsh va bezaklar asl abayadagidek bo&apos;lishi kerak. Qabul qilsangiz AI rasm asosiy
        bo&apos;ladi, asl rasm esa undan keyin qoladi.
      </p>
    </div>
  );
}

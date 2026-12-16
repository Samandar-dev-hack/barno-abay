"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { updateOrderAction } from "@/app/admin/(panel)/buyurtmalar/actions";
import { ORDER_STATUS_LABELS, type OrderStatus } from "@/lib/domain/types";
import { ConfirmButton } from "./ConfirmButton";

const NEXT: Partial<Record<OrderStatus, { to: OrderStatus; label: string }>> = {
  new: { to: "confirmed", label: "Tasdiqlash" },
  confirmed: { to: "shipped", label: "Yuborildi deb belgilash" },
  shipped: { to: "done", label: "Yakunlash" },
};

export function OrderControls({ id, status, adminNote }: { id: string; status: OrderStatus; adminNote: string }) {
  const router = useRouter();
  const [note, setNote] = useState(adminNote);
  const [saved, setSaved] = useState(false);
  const [pending, start] = useTransition();
  const next = NEXT[status];

  const update = (patch: { status?: OrderStatus; adminNote?: string }) =>
    start(async () => {
      await updateOrderAction(id, patch);
      router.refresh();
    });

  return (
    <section className="mt-4 flex flex-col gap-4 rounded-[2rem] bg-surface p-5 sm:p-7">
      <p className="text-sm">
        Holati: <strong>{ORDER_STATUS_LABELS[status]}</strong>
      </p>
      <div className="flex flex-wrap gap-2">
        {next && (
          <button
            type="button"
            disabled={pending}
            onClick={() => update({ status: next.to })}
            className="h-12 rounded-full bg-ink px-6 text-sm font-semibold text-bg disabled:opacity-50"
          >
            {next.label}
          </button>
        )}
        {status !== "cancelled" && status !== "done" && (
          <ConfirmButton
            message="Buyurtmani bekor qilasizmi?"
            confirmLabel="Ha, bekor qilish"
            onConfirm={async () => {
              await updateOrderAction(id, { status: "cancelled" });
              router.refresh();
            }}
            className="h-12 rounded-full border border-line px-6 text-sm text-danger"
          >
            Bekor qilish
          </ConfirmButton>
        )}
        {(status === "cancelled" || status === "done") && (
          <button
            type="button"
            disabled={pending}
            onClick={() => update({ status: "new" })}
            className="h-12 rounded-full border border-line px-6 text-sm"
          >
            Qayta ochish
          </button>
        )}
      </div>
      <label className="text-sm">
        Ichki izoh (mijoz ko&apos;rmaydi)
        <textarea
          value={note}
          onChange={(e) => {
            setNote(e.target.value);
            setSaved(false);
          }}
          rows={3}
          placeholder="Masalan: razmerni M ga almashtirdik"
          className="mt-1.5 block w-full rounded-2xl border border-line bg-bg px-4 py-3 text-base outline-none focus:border-ink"
        />
      </label>
      <div className="flex items-center gap-3">
        <button
          type="button"
          disabled={pending || note === adminNote}
          onClick={() =>
            start(async () => {
              await updateOrderAction(id, { adminNote: note });
              setSaved(true);
              router.refresh();
            })
          }
          className="h-11 rounded-full border border-ink px-5 text-sm font-semibold disabled:opacity-40"
        >
          Izohni saqlash
        </button>
        {saved && (
          <span role="status" className="text-sm text-muted">
            Saqlandi
          </span>
        )}
      </div>
    </section>
  );
}

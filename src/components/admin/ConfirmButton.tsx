"use client";

import { useState } from "react";

type Props = {
  message: string;
  confirmLabel?: string;
  onConfirm: () => Promise<void> | void;
  className?: string;
  children: React.ReactNode;
};

export function ConfirmButton({ message, confirmLabel = "Ha, o'chirish", onConfirm, className, children }: Props) {
  const [asking, setAsking] = useState(false);
  const [busy, setBusy] = useState(false);

  if (!asking)
    return (
      <button type="button" onClick={() => setAsking(true)} className={className}>
        {children}
      </button>
    );

  return (
    <div
      role="alertdialog"
      aria-label={message}
      className="flex flex-col gap-3 rounded-2xl border border-danger/40 bg-danger/5 p-4 text-sm"
    >
      <p>{message}</p>
      <div className="flex gap-2">
        <button
          type="button"
          disabled={busy}
          onClick={async () => {
            setBusy(true);
            try {
              await onConfirm();
            } finally {
              setBusy(false);
              setAsking(false);
            }
          }}
          className="h-10 rounded-full bg-danger px-4 font-semibold text-bg disabled:opacity-50"
        >
          {busy ? "…" : confirmLabel}
        </button>
        <button type="button" onClick={() => setAsking(false)} className="h-10 rounded-full border border-line px-4">
          Yo&apos;q
        </button>
      </div>
    </div>
  );
}

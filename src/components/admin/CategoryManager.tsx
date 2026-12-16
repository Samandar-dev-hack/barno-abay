"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { deleteCategoryAction, moveCategoryAction, saveCategoryAction } from "@/app/admin/(panel)/turkumlar/actions";
import type { Category } from "@/lib/domain/types";
import { ConfirmButton } from "./ConfirmButton";

const input = "h-11 min-w-0 flex-1 rounded-2xl border border-line bg-bg px-4 outline-none focus:border-ink";

function Row({ c, first, last, counts }: { c: Category; first: boolean; last: boolean; counts: number }) {
  const router = useRouter();
  const [name, setName] = useState(c.name);
  const [error, setError] = useState("");
  const [pending, start] = useTransition();

  return (
    <li className="flex flex-col gap-2 py-3">
      <div className="flex items-center gap-2">
        <label className="sr-only" htmlFor={`cat-${c.id}`}>
          Turkum nomi
        </label>
        <input id={`cat-${c.id}`} value={name} onChange={(e) => setName(e.target.value)} className={input} />
        {name.trim() !== c.name && (
          <button
            type="button"
            disabled={pending}
            onClick={() =>
              start(async () => {
                const r = await saveCategoryAction({ id: c.id, name });
                setError(r.ok ? "" : r.error);
                router.refresh();
              })
            }
            className="h-11 rounded-full bg-ink px-4 text-sm text-bg"
          >
            Saqlash
          </button>
        )}
        <button
          type="button"
          aria-label={`${c.name}: yuqoriga`}
          disabled={first || pending}
          onClick={() => start(async () => (await moveCategoryAction(c.id, -1), router.refresh()))}
          className="h-11 w-11 rounded-full border border-line disabled:opacity-30"
        >
          ↑
        </button>
        <button
          type="button"
          aria-label={`${c.name}: pastga`}
          disabled={last || pending}
          onClick={() => start(async () => (await moveCategoryAction(c.id, 1), router.refresh()))}
          className="h-11 w-11 rounded-full border border-line disabled:opacity-30"
        >
          ↓
        </button>
      </div>
      <div className="flex items-center justify-between gap-2 pl-1 text-xs text-muted">
        <span>{counts} ta abaya</span>
        <ConfirmButton
          message={`"${c.name}" turkumini o'chirasizmi? Undagi abayalar saytda qoladi, faqat turkumsiz bo'ladi.`}
          onConfirm={async () => {
            await deleteCategoryAction(c.id);
            router.refresh();
          }}
          className="text-danger underline underline-offset-4"
        >
          O&apos;chirish
        </ConfirmButton>
      </div>
      {error && <p className="text-sm text-danger">{error}</p>}
    </li>
  );
}

export function CategoryManager({ categories, counts }: { categories: Category[]; counts: Record<string, number> }) {
  const router = useRouter();
  const [name, setName] = useState("");
  const [error, setError] = useState("");
  const [pending, start] = useTransition();

  return (
    <div className="mt-6 rounded-[2rem] bg-surface p-5 sm:p-7">
      <ul className="divide-y divide-line">
        {categories.map((c, i) => (
          <Row key={c.id} c={c} first={i === 0} last={i === categories.length - 1} counts={counts[c.id] ?? 0} />
        ))}
      </ul>
      <form
        className="mt-4 flex gap-2 border-t border-line pt-4"
        onSubmit={(e) => {
          e.preventDefault();
          start(async () => {
            const r = await saveCategoryAction({ name });
            if (r.ok) {
              setName("");
              setError("");
              router.refresh();
            } else setError(r.error);
          });
        }}
      >
        <label className="sr-only" htmlFor="new-cat">
          Yangi turkum
        </label>
        <input
          id="new-cat"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Yangi turkum nomi"
          className={input}
        />
        <button type="submit" disabled={pending} className="h-11 rounded-full bg-ink px-5 text-sm font-semibold text-bg">
          Qo&apos;shish
        </button>
      </form>
      {error && <p className="mt-2 text-sm text-danger">{error}</p>}
    </div>
  );
}

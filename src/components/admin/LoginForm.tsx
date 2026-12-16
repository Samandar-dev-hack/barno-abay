"use client";

import { useActionState } from "react";
import { loginAction, type LoginState } from "@/app/admin/login/actions";

const input = "mt-1.5 block h-12 w-full rounded-2xl border border-line bg-surface px-4 text-base outline-none focus:border-ink";

export function LoginForm() {
  const [state, action, pending] = useActionState<LoginState, FormData>(loginAction, null);
  return (
    <form action={action} className="mt-8 flex flex-col gap-4 rounded-[2rem] bg-surface p-6 shadow-sm">
      <label className="text-sm">
        Email
        <input
          name="email"
          type="email"
          autoComplete="username"
          required
          defaultValue={state?.email ?? ""}
          key={state?.email ?? ""}
          className={input}
        />
      </label>
      <label className="text-sm">
        Parol
        <input name="password" type="password" autoComplete="current-password" required className={input} />
      </label>
      {state?.error && (
        <p role="alert" className="rounded-2xl bg-danger/10 px-4 py-3 text-sm text-danger">
          {state.error}
        </p>
      )}
      <button
        type="submit"
        disabled={pending}
        className="mt-2 h-12 rounded-full bg-ink font-semibold text-bg transition hover:bg-gold-deep disabled:opacity-50"
      >
        {pending ? "Tekshirilmoqda…" : "Kirish"}
      </button>
    </form>
  );
}

"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { verifyPassword } from "@/lib/auth/password";
import { SESSION_COOKIE, SESSION_DAYS, sessionSecret, signSession } from "@/lib/auth/session";
import { getStore } from "@/lib/store";

export type LoginState = { error: string; email: string } | null;

export async function loginAction(_prev: LoginState, form: FormData): Promise<LoginState> {
  const email = String(form.get("email") ?? "").trim();
  const password = String(form.get("password") ?? "");
  const admin = email ? await getStore().getAdminByEmail(email) : null;
  const ok = admin ? await verifyPassword(password, admin.passwordHash) : false;
  if (!admin || !ok) {
    await new Promise((r) => setTimeout(r, 600));
    return { error: "Email yoki parol noto'g'ri", email };
  }
  const maxAge = SESSION_DAYS * 24 * 60 * 60;
  const token = signSession({ adminId: admin.id, exp: Date.now() + maxAge * 1000 }, sessionSecret());
  (await cookies()).set(SESSION_COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/admin",
    maxAge,
  });
  redirect("/admin/buyurtmalar");
}

export async function logoutAction() {
  (await cookies()).delete({ name: SESSION_COOKIE, path: "/admin" });
  redirect("/admin/login");
}

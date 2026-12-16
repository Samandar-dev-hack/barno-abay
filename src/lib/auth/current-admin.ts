import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { SESSION_COOKIE, sessionSecret, verifySession } from "./session";

export async function currentAdmin(): Promise<{ adminId: string } | null> {
  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  if (!token) return null;
  return verifySession(token, sessionSecret(), Date.now());
}

export async function requireAdmin(): Promise<{ adminId: string }> {
  const a = await currentAdmin();
  if (!a) redirect("/admin/login");
  return a;
}

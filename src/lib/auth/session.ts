import { createHmac, timingSafeEqual } from "node:crypto";

export const SESSION_COOKIE = "barno_admin";
export const SESSION_DAYS = 30;

type Payload = { adminId: string; exp: number };

function sign(data: string, secret: string): string {
  return createHmac("sha256", secret).update(data).digest("base64url");
}

export function signSession(p: Payload, secret: string): string {
  const data = Buffer.from(JSON.stringify(p)).toString("base64url");
  return `${data}.${sign(data, secret)}`;
}

export function verifySession(token: string, secret: string, nowMs: number): { adminId: string } | null {
  const parts = token.split(".");
  if (parts.length !== 2 || !parts[0] || !parts[1]) return null;
  const [data, sig] = parts;
  const expected = Buffer.from(sign(data, secret));
  const given = Buffer.from(sig);
  if (expected.length !== given.length || !timingSafeEqual(expected, given)) return null;
  try {
    const p = JSON.parse(Buffer.from(data, "base64url").toString("utf8")) as Partial<Payload>;
    if (typeof p.adminId !== "string" || typeof p.exp !== "number" || p.exp <= nowMs) return null;
    return { adminId: p.adminId };
  } catch {
    return null;
  }
}

export function sessionSecret(): string {
  const s = process.env.SESSION_SECRET;
  if (s && s.length >= 16) return s;
  if (process.env.NODE_ENV === "production") throw new Error("SESSION_SECRET kamida 16 belgi bo'lishi kerak");
  return "dev-only-session-secret-change-me";
}

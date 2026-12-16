import { describe, expect, it } from "vitest";
import { signSession, verifySession } from "@/lib/auth/session";

const secret = "a-long-test-secret-value-1234567890";
const now = 1_800_000_000_000;

describe("session token", () => {
  it("round-trips the admin id", () => {
    const t = signSession({ adminId: "a1", exp: now + 1000 }, secret);
    expect(verifySession(t, secret, now)).toEqual({ adminId: "a1" });
  });

  it("rejects a tampered payload", () => {
    const t = signSession({ adminId: "a1", exp: now + 1000 }, secret);
    const [, sig] = t.split(".");
    const forged = Buffer.from(JSON.stringify({ adminId: "a2", exp: now + 1000 })).toString("base64url");
    expect(verifySession(`${forged}.${sig}`, secret, now)).toBeNull();
  });

  it("rejects the wrong secret, an expired token and garbage", () => {
    const t = signSession({ adminId: "a1", exp: now + 1000 }, secret);
    expect(verifySession(t, "another-secret-value-0987654321", now)).toBeNull();
    expect(verifySession(signSession({ adminId: "a1", exp: now - 1 }, secret), secret, now)).toBeNull();
    expect(verifySession("garbage", secret, now)).toBeNull();
    expect(verifySession("", secret, now)).toBeNull();
    expect(verifySession("a.b.c", secret, now)).toBeNull();
  });
});

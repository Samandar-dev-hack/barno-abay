import { afterEach, describe, expect, it, vi } from "vitest";

afterEach(() => {
  vi.unstubAllEnvs();
  vi.resetModules();
});

describe("getStore", () => {
  it("refuses the file store on Vercel without Supabase settings", async () => {
    vi.stubEnv("VERCEL", "1");
    vi.stubEnv("SUPABASE_URL", "");
    vi.stubEnv("SUPABASE_SERVICE_ROLE_KEY", "");
    const { getStore } = await import("@/lib/store");
    expect(() => getStore()).toThrow("SUPABASE_URL");
  });

  it("uses the file store locally", async () => {
    vi.stubEnv("VERCEL", "");
    vi.stubEnv("SUPABASE_URL", "");
    const { getStore } = await import("@/lib/store");
    expect(typeof getStore().listProducts).toBe("function");
  });
});

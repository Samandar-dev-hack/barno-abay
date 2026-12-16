import { mkdtemp } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { createJsonStore } from "@/lib/store/json-store";
import type { ShopStore } from "@/lib/store/types";
import { productInput } from "../lib/store/contract";

const state: { store: ShopStore | null } = { store: null };
vi.mock("@/lib/store", () => ({ getStore: () => state.store }));

const { default: sitemap } = await import("@/app/sitemap");
const { default: robots } = await import("@/app/robots");

beforeEach(async () => {
  const dir = await mkdtemp(path.join(tmpdir(), "barno-seo-"));
  state.store = createJsonStore(path.join(dir, "db.json"), path.join(dir, "up"), "/uploads");
  process.env.SITE_URL = "https://barno.uz";
});

describe("seo files", () => {
  it("sitemap lists home, catalog and visible abayas only", async () => {
    await state.store!.saveProduct(productInput({ name: "Ko'rinadi" }));
    await state.store!.saveProduct(productInput({ name: "Yashirin", isVisible: false }));
    const urls = (await sitemap()).map((e) => e.url);
    expect(urls).toEqual(["https://barno.uz/", "https://barno.uz/katalog", "https://barno.uz/abaya/korinadi"]);
  });

  it("robots keeps crawlers out of the admin and cart", () => {
    const r = robots();
    const rule = Array.isArray(r.rules) ? r.rules[0] : r.rules;
    expect(rule.disallow).toEqual(["/admin", "/savat", "/rahmat"]);
    expect(r.sitemap).toBe("https://barno.uz/sitemap.xml");
  });
});

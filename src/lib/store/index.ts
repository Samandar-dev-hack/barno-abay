import path from "node:path";
import { createJsonStore } from "./json-store";
import { createSupabaseStore } from "./supabase-store";
import type { ShopStore } from "./types";

let store: ShopStore | null = null;

export function getStore(): ShopStore {
  if (store) return store;
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (url && key) {
    store = createSupabaseStore(url, key);
  } else if (process.env.VERCEL) {
    throw new Error("SUPABASE_URL va SUPABASE_SERVICE_ROLE_KEY sozlanmagan: serverda fayl bazasi ishlamaydi");
  } else {
    const root = process.cwd();
    store = createJsonStore(path.join(root, ".data", "db.json"), path.join(root, "public", "uploads"), "/uploads");
  }
  return store;
}

export type { ShopStore } from "./types";

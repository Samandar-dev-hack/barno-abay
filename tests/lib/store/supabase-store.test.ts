import { createClient } from "@supabase/supabase-js";
import { describe, it } from "vitest";
import { createSupabaseStore } from "@/lib/store/supabase-store";
import { runStoreContract } from "./contract";

const url = process.env.TEST_SUPABASE_URL;
const key = process.env.TEST_SUPABASE_SERVICE_ROLE_KEY;

const TABLES = [
  "order_items",
  "orders",
  "stock",
  "product_images",
  "product_colors",
  "products",
  "categories",
  "regions",
  "admins",
];

async function wipe() {
  const db = createClient(url!, key!, { auth: { persistSession: false } });
  for (const t of TABLES) {
    const column = t === "stock" ? "size" : "id";
    const { error } = await db.from(t).delete().not(column, "is", null);
    if (error) throw error;
  }
  const { error } = await db.rpc("reset_order_number");
  if (error) throw error;
}

if (url && key) {
  runStoreContract("supabase", async () => {
    await wipe();
    return createSupabaseStore(url, key);
  });
} else {
  describe.skip("supabase store contract (set TEST_SUPABASE_URL and TEST_SUPABASE_SERVICE_ROLE_KEY)", () => {
    it("needs a test project", () => {});
  });
}

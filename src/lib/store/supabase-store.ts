import type { ShopStore } from "./types";

export function createSupabaseStore(url: string, serviceRoleKey: string): ShopStore {
  void url;
  void serviceRoleKey;
  throw new Error("Supabase store is not implemented yet");
}

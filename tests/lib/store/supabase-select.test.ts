import { describe, expect, it } from "vitest";
import { ORDER_SELECT, PRODUCT_SELECT } from "@/lib/store/supabase-store";

describe("supabase embeds name their foreign keys", () => {
  it("products embed colours, images and stock through explicit relationships", () => {
    expect(PRODUCT_SELECT).toContain("product_colors!product_colors_product_id_fkey(");
    expect(PRODUCT_SELECT).toContain("product_images!product_images_color_id_fkey(");
    expect(PRODUCT_SELECT).toContain("stock!stock_product_id_fkey(");
  });

  it("orders embed their items through order_id", () => {
    expect(ORDER_SELECT).toContain("order_items!order_items_order_id_fkey(");
  });
});

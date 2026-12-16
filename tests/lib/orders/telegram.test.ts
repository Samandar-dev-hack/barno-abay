import { afterEach, describe, expect, it, vi } from "vitest";
import type { Order } from "@/lib/domain/types";
import { formatOrderMessage, sendTelegram } from "@/lib/orders/telegram";

const order: Order = {
  id: "o1",
  number: "B-1001",
  orderKey: "k",
  customerName: "Malika",
  phone: "+998901234567",
  regionName: "Samarqand",
  deliveryFee: 35000,
  itemsTotal: 450000,
  total: 485000,
  address: "Registon ko'chasi 5",
  note: "",
  adminNote: "",
  status: "new",
  createdAt: "2026-12-16T10:00:00.000Z",
  items: [
    {
      productId: "p1",
      colorId: "c1",
      name: "Qora Dubay abaya",
      colorName: "Qora",
      size: "M",
      price: 450000,
      qty: 1,
      thumbUrl: null,
    },
  ],
};

afterEach(() => vi.restoreAllMocks());

describe("formatOrderMessage", () => {
  it("lists the order for Barno", () => {
    expect(formatOrderMessage(order, "https://barno.uz")).toBe(
      [
        "🛍 <b>Yangi buyurtma B-1001</b>",
        "👤 Malika · +998 90 123 45 67",
        "📍 Samarqand, Registon ko'chasi 5",
        "— Qora Dubay abaya · Qora · M × 1 = 450 000 so'm",
        "🚚 Yetkazish: 35 000 so'm",
        "💰 <b>Jami: 485 000 so'm</b>",
        "https://barno.uz/admin/buyurtmalar/o1",
      ].join("\n"),
    );
  });

  it("adds the note and escapes customer text", () => {
    const text = formatOrderMessage({ ...order, customerName: "<b>X</b>", note: "Kechqurun & tez" }, "https://barno.uz");
    expect(text).toContain("👤 &lt;b&gt;X&lt;/b&gt;");
    expect(text).toContain("📝 Izoh: Kechqurun &amp; tez");
  });

  it("says free delivery when the fee is zero", () => {
    expect(formatOrderMessage({ ...order, deliveryFee: 0 }, "https://barno.uz")).toContain("🚚 Yetkazish: bepul");
  });
});

describe("sendTelegram", () => {
  it("does not call Telegram without a token", async () => {
    const f = vi.spyOn(globalThis, "fetch");
    const log = vi.spyOn(console, "log").mockImplementation(() => {});
    await sendTelegram("salom", {});
    expect(f).not.toHaveBeenCalled();
    expect(log).toHaveBeenCalled();
  });

  it("posts HTML to the bot API", async () => {
    const f = vi.spyOn(globalThis, "fetch").mockResolvedValue(new Response(JSON.stringify({ ok: true })));
    await sendTelegram("salom", { token: "T", chatId: "42" });
    expect(f).toHaveBeenCalledWith(
      "https://api.telegram.org/botT/sendMessage",
      expect.objectContaining({
        method: "POST",
        body: JSON.stringify({ chat_id: "42", text: "salom", parse_mode: "HTML", disable_web_page_preview: true }),
      }),
    );
  });

  it("throws when Telegram answers with an error", async () => {
    vi.spyOn(globalThis, "fetch").mockResolvedValue(
      new Response(JSON.stringify({ ok: false, description: "chat not found" }), { status: 400 }),
    );
    await expect(sendTelegram("salom", { token: "T", chatId: "42" })).rejects.toThrow("chat not found");
  });
});

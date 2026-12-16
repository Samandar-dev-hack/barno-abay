"use server";

import { placeOrder, type PlaceOrderResult } from "@/lib/orders/place-order";
import { formatOrderMessage, sendTelegram } from "@/lib/orders/telegram";
import { getStore } from "@/lib/store";

export async function checkoutAction(raw: unknown): Promise<PlaceOrderResult> {
  const siteUrl = process.env.SITE_URL ?? "http://localhost:3000";
  return placeOrder(raw, {
    store: getStore(),
    notify: (o) =>
      sendTelegram(formatOrderMessage(o, siteUrl), {
        token: process.env.TELEGRAM_BOT_TOKEN,
        chatId: process.env.TELEGRAM_CHAT_ID,
      }),
    now: () => new Date(),
  });
}

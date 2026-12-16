import type { Order } from "@/lib/domain/types";
import { formatPhone, formatSom } from "@/lib/format";

function esc(s: string): string {
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

export function formatOrderMessage(o: Order, siteUrl: string): string {
  const lines = [
    `🛍 <b>Yangi buyurtma ${esc(o.number)}</b>`,
    `👤 ${esc(o.customerName)} · ${formatPhone(o.phone)}`,
    `📍 ${esc(o.regionName)}, ${esc(o.address)}`,
    ...o.items.map((i) => `— ${esc(i.name)} · ${esc(i.colorName)} · ${esc(i.size)} × ${i.qty} = ${formatSom(i.price * i.qty)}`),
    `🚚 Yetkazish: ${o.deliveryFee === 0 ? "bepul" : formatSom(o.deliveryFee)}`,
    `💰 <b>Jami: ${formatSom(o.total)}</b>`,
  ];
  if (o.note.trim()) lines.push(`📝 Izoh: ${esc(o.note.trim())}`);
  lines.push(`${siteUrl.replace(/\/$/, "")}/admin/buyurtmalar/${o.id}`);
  return lines.join("\n");
}

export async function sendTelegram(text: string, env: { token?: string; chatId?: string }): Promise<void> {
  if (!env.token || !env.chatId) {
    console.log(`[telegram o'chiq] ${text}`);
    return;
  }
  const res = await fetch(`https://api.telegram.org/bot${env.token}/sendMessage`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ chat_id: env.chatId, text, parse_mode: "HTML", disable_web_page_preview: true }),
  });
  const body = (await res.json().catch(() => ({}))) as { ok?: boolean; description?: string };
  if (!res.ok || !body.ok) throw new Error(`Telegram: ${body.description ?? res.status}`);
}

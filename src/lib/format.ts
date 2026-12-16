export function formatSom(n: number): string {
  const digits = Math.round(n).toString();
  return `${digits.replace(/\B(?=(\d{3})+(?!\d))/g, " ")} so'm`;
}

export function normalizePhone(raw: string): string | null {
  const digits = raw.replace(/\D/g, "");
  if (/[a-z]/i.test(raw)) return null;
  if (digits.length === 9) return `+998${digits}`;
  if (digits.length === 12 && digits.startsWith("998")) return `+${digits}`;
  return null;
}

export function formatPhone(p: string): string {
  const m = /^\+998(\d{2})(\d{3})(\d{2})(\d{2})$/.exec(p);
  if (!m) return p;
  return `+998 ${m[1]} ${m[2]} ${m[3]} ${m[4]}`;
}

const MONTHS = ["yan", "fev", "mar", "apr", "may", "iyun", "iyul", "avg", "sen", "okt", "noy", "dek"];
const TASHKENT_OFFSET_MS = 5 * 60 * 60 * 1000;

function tashkentParts(d: Date) {
  const t = new Date(d.getTime() + TASHKENT_OFFSET_MS);
  return { y: t.getUTCFullYear(), m: t.getUTCMonth(), d: t.getUTCDate(), hh: t.getUTCHours(), mm: t.getUTCMinutes() };
}

export function formatWhen(iso: string, now: Date = new Date()): string {
  const a = tashkentParts(new Date(iso));
  const n = tashkentParts(now);
  const y = tashkentParts(new Date(now.getTime() - 24 * 60 * 60 * 1000));
  const time = `${String(a.hh).padStart(2, "0")}:${String(a.mm).padStart(2, "0")}`;
  if (a.y === n.y && a.m === n.m && a.d === n.d) return `bugun ${time}`;
  if (a.y === y.y && a.m === y.m && a.d === y.d) return `kecha ${time}`;
  return `${a.d}-${MONTHS[a.m]}${a.y !== n.y ? ` ${a.y}` : ""}, ${time}`;
}

export function slugify(s: string): string {
  return s
    .toLowerCase()
    .replace(/['‘’ʻʼ`]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

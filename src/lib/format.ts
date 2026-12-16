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

export function slugify(s: string): string {
  return s
    .toLowerCase()
    .replace(/['‘’ʻʼ`]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

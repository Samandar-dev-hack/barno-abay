import { describe, expect, it } from "vitest";
import { formatPhone, formatSom, normalizePhone, slugify } from "@/lib/format";

describe("formatSom", () => {
  it("groups thousands with spaces and adds so'm", () => {
    expect(formatSom(450000)).toBe("450 000 so'm");
    expect(formatSom(1250000)).toBe("1 250 000 so'm");
    expect(formatSom(0)).toBe("0 so'm");
  });
});

describe("normalizePhone", () => {
  it("accepts the ways people type Uzbek numbers", () => {
    expect(normalizePhone("90 123 45 67")).toBe("+998901234567");
    expect(normalizePhone("901234567")).toBe("+998901234567");
    expect(normalizePhone("+998 (90) 123-45-67")).toBe("+998901234567");
    expect(normalizePhone("998901234567")).toBe("+998901234567");
  });
  it("rejects wrong lengths and letters", () => {
    expect(normalizePhone("12345")).toBeNull();
    expect(normalizePhone("90123456")).toBeNull();
    expect(normalizePhone("9012345678")).toBeNull();
    expect(normalizePhone("abc")).toBeNull();
  });
});

describe("formatPhone", () => {
  it("shows a stored number in groups", () => {
    expect(formatPhone("+998901234567")).toBe("+998 90 123 45 67");
  });
});

describe("slugify", () => {
  it("drops Uzbek apostrophes and joins words with dashes", () => {
    expect(slugify("Qora to'q Dubay abaya")).toBe("qora-toq-dubay-abaya");
    expect(slugify("  Oq   g'ilof ")).toBe("oq-gilof");
    expect(slugify("Oʻzbek gʻoyasi")).toBe("ozbek-goyasi");
  });
});

describe("formatWhen", () => {
  const now = new Date("2026-12-16T12:00:00.000Z");
  it("uses Tashkent time with today and yesterday words", async () => {
    const { formatWhen } = await import("@/lib/format");
    expect(formatWhen("2026-12-16T09:32:00.000Z", now)).toBe("bugun 14:32");
    expect(formatWhen("2026-12-15T20:05:00.000Z", now)).toBe("bugun 01:05");
    expect(formatWhen("2026-12-15T09:32:00.000Z", now)).toBe("kecha 14:32");
    expect(formatWhen("2026-11-03T04:00:00.000Z", now)).toBe("3-noy, 09:00");
  });
});

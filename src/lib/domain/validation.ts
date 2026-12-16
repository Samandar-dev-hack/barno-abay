import { z } from "zod";
import { normalizePhone } from "@/lib/format";

export const cartLineSchema = z.object({
  productId: z.string().min(1),
  colorId: z.string().min(1),
  size: z.string().min(1),
  qty: z.number().int().min(1).max(10),
  seenPrice: z.number().int().nonnegative().optional(),
});

export const checkoutSchema = z.object({
  customerName: z.string().trim().min(2, "Ismingizni yozing").max(60, "Ism juda uzun"),
  phone: z.string().transform((v, ctx) => {
    const p = normalizePhone(v);
    if (!p) {
      ctx.addIssue({ code: "custom", message: "Telefon raqami noto'g'ri" });
      return z.NEVER;
    }
    return p;
  }),
  regionId: z.string().min(1, "Viloyatni tanlang"),
  address: z.string().trim().min(5, "Manzilni to'liqroq yozing").max(200, "Manzil juda uzun"),
  note: z.string().trim().max(500, "Izoh juda uzun").default(""),
  website: z.string().default(""),
  orderKey: z.string().min(1).max(100),
  lines: z.array(cartLineSchema).min(1, "Savat bo'sh").max(20),
});

export type CheckoutInput = z.infer<typeof checkoutSchema>;

const imageRefSchema = z.object({ url: z.string().min(1), thumbUrl: z.string().min(1) });

const colorInputSchema = z.object({
  id: z.string().optional(),
  name: z.string().trim().min(1, "Rang nomini yozing").max(40),
  hex: z.string().regex(/^#[0-9a-fA-F]{6}$/, "Rang kodi noto'g'ri"),
  images: z.array(imageRefSchema).min(1, "Har rangga kamida bitta rasm"),
});

const priceSchema = z
  .number({ message: "Narxni yozing" })
  .int("Narx butun son bo'lsin")
  .min(1000, "Narx juda kichik")
  .max(100_000_000, "Narx juda katta");

export const productInputSchema = z
  .object({
    name: z.string().trim().min(2, "Nomini yozing").max(80, "Nom juda uzun"),
    description: z.string().trim().max(2000).default(""),
    nameRu: z.string().trim().max(80).nullable().default(null),
    descriptionRu: z.string().trim().max(2000).nullable().default(null),
    price: priceSchema,
    oldPrice: priceSchema.nullable(),
    categoryId: z.string().nullable(),
    sizes: z.array(z.string().trim().min(1).max(12)).min(1, "Kamida bitta razmer qo'shing"),
    colors: z.array(colorInputSchema).min(1, "Kamida bitta rang qo'shing"),
    stock: z.array(z.object({ colorId: z.string(), size: z.string(), inStock: z.boolean() })),
    onRail: z.boolean(),
    railImage: z.string().nullable(),
    isVisible: z.boolean(),
    sort: z.number().int(),
  })
  .refine((p) => p.oldPrice === null || p.oldPrice > p.price, {
    message: "Eski narx yangi narxdan katta bo'lishi kerak",
    path: ["oldPrice"],
  });

export function fieldErrors(issues: { path: PropertyKey[]; message: string }[]): Record<string, string> {
  const out: Record<string, string> = {};
  for (const i of issues) {
    const key = i.path.map(String).join(".") || "form";
    if (!(key in out)) out[key] = i.message;
  }
  return out;
}

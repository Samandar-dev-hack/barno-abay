import type { MetadataRoute } from "next";
import { getStore } from "@/lib/store";

export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = (process.env.SITE_URL ?? "http://localhost:3000").replace(/\/$/, "");
  const products = await getStore().listProducts();
  return [
    { url: `${base}/`, changeFrequency: "daily", priority: 1 },
    { url: `${base}/katalog`, changeFrequency: "daily", priority: 0.9 },
    ...products.map((p) => ({ url: `${base}/abaya/${p.slug}`, lastModified: p.createdAt, priority: 0.7 })),
  ];
}

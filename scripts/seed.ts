import { mkdir, rm, writeFile } from "node:fs/promises";
import path from "node:path";
import { hashPassword } from "../src/lib/auth/password";
import { slugify } from "../src/lib/format";
import { createJsonStore } from "../src/lib/store/json-store";
import { SEED_CATEGORIES, SEED_PALETTE, SEED_PRODUCTS, SEED_REGIONS, abayaSvg } from "../src/lib/store/seed";

const DEMO_ADMIN = { email: "admin@barno.local", password: "demo-parol-2026" };

async function main() {
  const root = process.cwd();
  const dbFile = path.join(root, ".data", "db.json");
  const seedDir = path.join(root, "public", "seed");
  await rm(dbFile, { force: true });
  await rm(seedDir, { recursive: true, force: true });
  await mkdir(seedDir, { recursive: true });

  const store = createJsonStore(dbFile, path.join(root, "public", "uploads"), "/uploads");
  await store.saveRegions(SEED_REGIONS);
  const categories = new Map<string, string>();
  for (const c of SEED_CATEGORIES) categories.set(c.name, (await store.saveCategory(c)).id);

  let sort = 0;
  for (const p of SEED_PRODUCTS) {
    const slug = slugify(p.name);
    const colors = [];
    for (const [i, name] of p.colors.entries()) {
      const hex = SEED_PALETTE.find((x) => x.name === name)!.hex;
      const file = `${slug}-${i + 1}.svg`;
      await writeFile(path.join(seedDir, file), abayaSvg(hex));
      colors.push({ name, hex, images: [{ url: `/seed/${file}`, thumbUrl: `/seed/${file}` }] });
    }
    const saved = await store.saveProduct({
      name: p.name,
      description: p.description,
      nameRu: null,
      descriptionRu: null,
      price: p.price,
      oldPrice: p.oldPrice ?? null,
      categoryId: categories.get(p.category) ?? null,
      sizes: p.sizes,
      colors,
      stock: [],
      onRail: p.onRail,
      railImage: null,
      isVisible: true,
      sort: sort++,
    });
    if (p.soldOut?.length) {
      const stock = saved.stock.map((s) =>
        p.soldOut!.some(([ci, size]) => saved.colors[ci].id === s.colorId && size === s.size) ? { ...s, inStock: false } : s,
      );
      await store.saveProduct({ ...saved, stock }, saved.id);
    }
  }
  await store.createAdmin(DEMO_ADMIN.email, await hashPassword(DEMO_ADMIN.password));
  const products = await store.listProducts({ includeHidden: true });
  console.log(`Demo admin: ${DEMO_ADMIN.email}`);
  console.log(`Seed tayyor: ${products.length} ta abaya, ${SEED_REGIONS.length} ta viloyat, ${categories.size} ta turkum`);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});

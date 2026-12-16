# Abays by Barno — Shop Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** An online abaya shop for @barno_abayas where customers order from the site and Barno manages products, colours, stock, delivery prices and orders from her phone.

**Architecture:** One Next.js App Router app. All data goes through a `ShopStore` interface with two implementations: a JSON-file store (local development and demo, no accounts needed) and a Supabase store (production: Postgres + Storage, server-only service-role access). Business rules (pricing, stock, validation, order placement) are pure functions tested with Vitest; pages and server actions are thin. New orders are saved first, then sent to Telegram.

**Tech Stack:** Next.js 16 (App Router, server actions), React 19, TypeScript, Tailwind CSS 4, Zod, Vitest + Testing Library, `@supabase/supabase-js` 2, pnpm 9, Node 26.

**Spec:** `docs/superpowers/specs/2026-12-16-barno-abayas-design.md`

**Change from spec §5 (Claude's call, recorded here and in the spec):** admin login uses the app's own `admins` table (scrypt password hash + HMAC-signed cookie) instead of Supabase Auth, so the same login works in the JSON store and the Supabase store, and RLS can deny all public access (the server alone talks to the database).

## Global Constraints

- Project root: `C:\Users\Админ\Desktop\barno-abayas` (own git repo, not tokzor-mramor). Package manager `pnpm`.
- All customer and admin text in Uzbek Latin with the proper apostrophes (`o'`, `g'`, `so'm`).
- Prices are integer so'm. Display: `formatSom(450000) === "450 000 so'm"` (regular space as thousands separator).
- Phone: stored as `+998XXXXXXXXX` (12 digits after `+`); shown as `+998 90 123 45 67`.
- Order numbers: `B-1001`, `B-1002`, … (first order is `B-1001`).
- Order statuses and labels: `new` Yangi, `confirmed` Tasdiqlandi, `shipped` Yuborildi, `done` Yakunlandi, `cancelled` Bekor qilindi.
- Mobile first: every page works at 360 px wide with no horizontal page scroll; admin is single-column with tap targets ≥ 44 px.
- Images are served as uploaded (no Vercel image optimizer): uploads are resized in the browser to WebP, full ≤ 1600 px and thumb ≤ 600 px on the longest side; lists use thumbs, product gallery uses full.
- Animations respect `prefers-reduced-motion: reduce` (no sway, no drift).
- WCAG 2.2 AA: colour contrast, visible focus, labels on every input, rail and gallery usable by keyboard.
- Look: background `#FBF8F3`, ink `#1A1714`, muted `#6B625A`, line `#E7E0D5`, gold accent `#B08D57`; headings Cormorant Garamond, body Manrope (both via `next/font/google`, `latin-ext`).
- Environment variables (`.env.example`): `SITE_URL`, `SESSION_SECRET`, `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, `TELEGRAM_BOT_TOKEN`, `TELEGRAM_CHAT_ID`. When `SUPABASE_URL` is empty the JSON store is used; when Telegram vars are empty the message is printed to the server log.
- Checks before every commit: `pnpm test`, `pnpm typecheck`, `pnpm lint` all pass.

## Review Focus

1. **Cart is stale** — a cart line whose product Barno has since hidden, deleted, re-priced, or whose colour × size she marked sold out. Expected: checkout refuses, names the exact line and reason, offers "Savatdan olib tashlash"; total always comes from the server. Test: Task 5 `rejects stale cart lines`.
2. **Phone typed many ways** — `90 123 45 67`, `901234567`, `+998 (90) 123-45-67`, `998901234567`. Expected: all normalise to `+998901234567`; `12345`, letters, or 8/10-digit numbers are rejected with "Telefon raqami noto'g'ri". Test: Task 2 `normalizePhone`.
3. **Double tap on "Buyurtma berish"** (slow 3G). Expected: exactly one order. The button disables while pending and the checkout sends a client-generated `orderKey`; a repeated key returns the first order. Test: Task 5 `same orderKey returns the same order`.
4. **iPhone HEIC or huge photo upload** in the admin. Expected: JPG/PNG/WebP up to 25 MB are resized; anything the browser cannot decode shows "Bu rasmni ochib bo'lmadi. JPG yoki PNG yuklang." and nothing is saved. Test: Task 9 `resizeImage rejects undecodable file`.
5. **Deleting a product that has past orders.** Expected: the product disappears from the shop, old orders still show name, colour, size, price. Test: Task 3 contract `deleteProduct keeps order snapshots`.

---

## File Structure

```
src/
  app/
    layout.tsx                    fonts, tokens, header/footer shell
    page.tsx                      home: rail, slogan, categories, new arrivals, socials
    katalog/page.tsx              catalog with ?turkum=&saralash=
    abaya/[slug]/page.tsx         product page
    savat/page.tsx                cart + checkout form
    rahmat/[number]/page.tsx      thank-you page
    not-found.tsx, sitemap.ts, robots.ts, opengraph-image.tsx
    actions/checkout.ts           server action → placeOrder
    admin/
      login/page.tsx, actions.ts
      layout.tsx                  session guard + admin nav
      page.tsx                    redirect → /admin/buyurtmalar
      buyurtmalar/page.tsx, [id]/page.tsx, actions.ts
      mahsulotlar/page.tsx, yangi/page.tsx, [id]/page.tsx, actions.ts
      turkumlar/page.tsx, actions.ts
      yetkazish/page.tsx, actions.ts
  components/
    shop/  Header.tsx Footer.tsx HangerRail.tsx ProductCard.tsx ProductOptions.tsx Gallery.tsx CartProvider.tsx CheckoutForm.tsx
    admin/ ProductForm.tsx ColorEditor.tsx StockGrid.tsx ImageUploader.tsx ConfirmButton.tsx
  lib/
    format.ts                     formatSom, formatPhone, normalizePhone, slugify
    domain/types.ts               all shared types
    domain/stock.ts               availability helpers
    domain/pricing.ts             computeOrder
    domain/validation.ts          zod schemas
    domain/cart.ts                cart reducer
    store/types.ts                ShopStore interface
    store/json-store.ts           JSON-file store
    store/supabase-store.ts       Supabase store
    store/index.ts                getStore()
    store/seed.ts                 seed data
    orders/place-order.ts         placeOrder
    orders/telegram.ts            formatOrderMessage, sendTelegram
    auth/password.ts, auth/session.ts, auth/current-admin.ts
    images/resize.ts              browser-side resize
scripts/
  seed.ts                         writes .data/db.json + public/seed/*.svg
  create-admin.ts                 pnpm admin:create <email> <password>
supabase/schema.sql
tests/                            mirrors src/lib (+ components where noted)
```

---

### Task 1: Project skeleton, design tokens, formatting helpers

**Files:**
- Create: Next.js app via `pnpm create next-app@16 . --ts --tailwind --eslint --app --src-dir --import-alias "@/*" --use-pnpm` (run in the existing folder; keep `docs/`), `vitest.config.ts`, `.env.example`, `src/lib/format.ts`, `src/app/layout.tsx`, `src/app/globals.css`, `src/components/shop/Header.tsx`, `src/components/shop/Footer.tsx`, `.gitignore` (+ `.data/`, `public/uploads/`)
- Test: `tests/lib/format.test.ts`

**Interfaces:**
- Produces: `formatSom(n: number): string`, `formatPhone(p: string): string`, `normalizePhone(raw: string): string | null`, `slugify(s: string): string`; CSS tokens `--bg --ink --muted --line --gold` and Tailwind theme colours `bg ink muted line gold`; font CSS variables `--font-serif`, `--font-sans`.

- [ ] **Step 1:** `git init`, scaffold, add `vitest`, `@vitejs/plugin-react`, `jsdom`, `@testing-library/react`, `@testing-library/user-event`, `zod`, `tsx`. Scripts: `test` = `vitest run`, `typecheck` = `tsc --noEmit`, `seed` = `tsx scripts/seed.ts`, `admin:create` = `tsx scripts/create-admin.ts`.
- [ ] **Step 2: Write failing tests** in `tests/lib/format.test.ts`:

```ts
expect(formatSom(450000)).toBe("450 000 so'm")
expect(formatSom(1250000)).toBe("1 250 000 so'm")
expect(formatSom(0)).toBe("0 so'm")
expect(normalizePhone("90 123 45 67")).toBe("+998901234567")
expect(normalizePhone("901234567")).toBe("+998901234567")
expect(normalizePhone("+998 (90) 123-45-67")).toBe("+998901234567")
expect(normalizePhone("998901234567")).toBe("+998901234567")
expect(normalizePhone("12345")).toBeNull()
expect(normalizePhone("90123456")).toBeNull()
expect(normalizePhone("abc")).toBeNull()
expect(formatPhone("+998901234567")).toBe("+998 90 123 45 67")
expect(slugify("Qora to'q Dubay abaya")).toBe("qora-toq-dubay-abaya")
expect(slugify("  Oq   g'ilof ")).toBe("oq-gilof")
```

- [ ] **Step 3:** Run `pnpm test` → FAIL (module not found).
- [ ] **Step 4:** Implement `src/lib/format.ts`. `normalizePhone`: strip non-digits; 9 digits → prefix `998`; 12 digits starting `998` → keep; anything else `null`. `slugify`: lowercase, drop `'`, `‘`, `ʻ`, `’`, non `[a-z0-9]` → `-`, collapse/trim dashes.
- [ ] **Step 5:** Layout: `<html lang="uz">`, fonts, `globals.css` tokens + Tailwind `@theme`, body `bg-bg text-ink font-sans`. Header: logo "Abays by Barno" (serif), links Katalog / Biz haqimizda (`/#biz`) / Aloqa (`/#aloqa`), cart link with count placeholder `0`; collapses to a menu button under 640 px. Footer: Instagram `https://www.instagram.com/barno_abayas/`, Telegram `https://t.me/barno_abayass`, phone placeholder `+998 00 000 00 00` (Barno replaces), "Ish vaqti: 09:00–21:00".
- [ ] **Step 6:** `pnpm test && pnpm typecheck && pnpm lint && pnpm build` → all pass.
- [ ] **Step 7:** Commit `skeleton: Next.js, tokens, format helpers`.

### Task 2: Domain types, stock rules, validation

**Files:**
- Create: `src/lib/domain/types.ts`, `src/lib/domain/stock.ts`, `src/lib/domain/validation.ts`
- Test: `tests/lib/domain/stock.test.ts`, `tests/lib/domain/validation.test.ts`

**Interfaces:**
- Produces (`types.ts`):

```ts
type ImageRef = { url: string; thumbUrl: string }
type ProductColor = { id: string; name: string; hex: string; images: ImageRef[] }
type StockCell = { colorId: string; size: string; inStock: boolean }
type Product = {
  id: string; slug: string; name: string; description: string
  nameRu: string | null; descriptionRu: string | null
  price: number; oldPrice: number | null; categoryId: string | null
  sizes: string[]; colors: ProductColor[]; stock: StockCell[]
  onRail: boolean; railImage: string | null; isVisible: boolean; sort: number; createdAt: string
}
type ProductInput = Omit<Product, "id" | "slug" | "createdAt" | "colors"> & {
  colors: (Omit<ProductColor, "id"> & { id?: string })[]
}
type Category = { id: string; name: string; slug: string; sort: number }
type Region = { id: string; name: string; deliveryFee: number; sort: number }
type OrderStatus = "new" | "confirmed" | "shipped" | "done" | "cancelled"
type CartLine = { productId: string; colorId: string; size: string; qty: number }
type OrderItem = { productId: string | null; colorId: string | null; name: string; colorName: string; size: string; price: number; qty: number }
type Order = {
  id: string; number: string; orderKey: string; customerName: string; phone: string
  regionName: string; deliveryFee: number; itemsTotal: number; total: number
  address: string; note: string; adminNote: string; status: OrderStatus; createdAt: string; items: OrderItem[]
}
type OrderDraft = Omit<Order, "id" | "number" | "createdAt" | "status" | "adminNote">
type Admin = { id: string; email: string; passwordHash: string }
const ORDER_STATUS_LABELS: Record<OrderStatus, string>
```

- Produces (`stock.ts`): `isInStock(p: Product, colorId: string, size: string): boolean`, `colorAvailable(p, colorId): boolean`, `productAvailable(p): boolean`, `mainImage(p): ImageRef | null`, `fullStockGrid(colors: {id:string}[], sizes: string[], previous: StockCell[]): StockCell[]` (one cell per colour × size, keeps previous `inStock`, new cells default `true`).
- Produces (`validation.ts`): `checkoutSchema` (zod) → `CheckoutInput = { customerName: string; phone: string /*normalised*/; regionId: string; address: string; note: string; website: string; orderKey: string; lines: CartLine[] }`; `productInputSchema` → `ProductInput`. Messages in Uzbek: name 2–60 chars "Ismingizni yozing"; phone via `normalizePhone` "Telefon raqami noto'g'ri"; address 5–200 "Manzilni to'liqroq yozing"; `lines` 1–20, `qty` 1–10; product: name 2–80, price integer 1 000–100 000 000, `oldPrice` null or > price ("Eski narx yangi narxdan katta bo'lishi kerak"), sizes ≥ 1, colors ≥ 1 ("Kamida bitta rang qo'shing"), each colour ≥ 1 image ("Har rangga kamida bitta rasm").

- [ ] **Step 1: Failing tests.** `stock.test.ts` with a fixture product (colours Qora `c1`, Bej `c2`; sizes S, M; stock: c1/S false, c1/M true, c2/* true):

```ts
expect(isInStock(p, "c1", "S")).toBe(false)
expect(isInStock(p, "c1", "M")).toBe(true)
expect(isInStock(p, "c1", "XL")).toBe(false)
expect(colorAvailable(p, "c1")).toBe(true)
expect(productAvailable({ ...p, stock: p.stock.map(s => ({ ...s, inStock: false })) })).toBe(false)
expect(mainImage(p)?.url).toBe(p.colors[0].images[0].url)
expect(fullStockGrid([{id:"c1"},{id:"c3"}], ["S","L"], p.stock)).toEqual([
  {colorId:"c1",size:"S",inStock:false},{colorId:"c1",size:"L",inStock:true},
  {colorId:"c3",size:"S",inStock:true},{colorId:"c3",size:"L",inStock:true}])
```

`validation.test.ts`: valid checkout parses and phone becomes `+998901234567`; `phone: "123"` fails with "Telefon raqami noto'g'ri"; `lines: []` fails; `qty: 11` fails; product with `oldPrice: 300000, price: 450000` fails with the old-price message; product with a colour with `images: []` fails with "Har rangga kamida bitta rasm".
- [ ] **Step 2:** `pnpm test` → FAIL.
- [ ] **Step 3:** Implement the three files.
- [ ] **Step 4:** `pnpm test` → PASS; `pnpm typecheck` → PASS.
- [ ] **Step 5:** Commit `domain: types, stock rules, validation`.

### Task 3: ShopStore interface, JSON store, seed data

**Files:**
- Create: `src/lib/store/types.ts`, `src/lib/store/json-store.ts`, `src/lib/store/seed.ts`, `src/lib/store/index.ts`, `scripts/seed.ts`
- Test: `tests/lib/store/contract.ts` (shared suite), `tests/lib/store/json-store.test.ts`

**Interfaces:**
- Consumes: Task 2 types, `slugify`, `fullStockGrid`.
- Produces:

```ts
interface ShopStore {
  listCategories(): Promise<Category[]>
  saveCategory(c: { id?: string; name: string; sort: number }): Promise<Category>
  deleteCategory(id: string): Promise<void>
  listRegions(): Promise<Region[]>
  saveRegions(regions: Region[]): Promise<void>
  listProducts(o?: { includeHidden?: boolean; categorySlug?: string; onRail?: boolean }): Promise<Product[]>
  getProduct(id: string): Promise<Product | null>
  getProductBySlug(slug: string, o?: { includeHidden?: boolean }): Promise<Product | null>
  saveProduct(input: ProductInput, id?: string): Promise<Product>
  deleteProduct(id: string): Promise<void>
  uploadImage(file: { name: string; type: string; bytes: Uint8Array }): Promise<string>
  createOrder(draft: OrderDraft): Promise<Order>
  findOrderByKey(orderKey: string): Promise<Order | null>
  countOrdersByPhoneSince(phone: string, sinceIso: string): Promise<number>
  listOrders(o?: { status?: OrderStatus }): Promise<Order[]>
  getOrder(id: string): Promise<Order | null>
  getOrderByNumber(number: string): Promise<Order | null>
  updateOrder(id: string, patch: { status?: OrderStatus; adminNote?: string }): Promise<Order>
  getAdminByEmail(email: string): Promise<Admin | null>
  createAdmin(email: string, passwordHash: string): Promise<Admin>
}
function getStore(): ShopStore
function createJsonStore(filePath: string, uploadDir: string, uploadUrlPrefix: string): ShopStore
```

Rules both stores follow: `listProducts` default excludes `isVisible: false`, sorted by `sort` then newest; `saveProduct` sets `slug = slugify(name)` with `-2`, `-3` suffix on clash (slug kept on later edits), assigns ids to new colours, and rebuilds `stock` with `fullStockGrid`; `createOrder` assigns `B-1001`, `B-1002`…; `deleteProduct` sets `productId` and `colorId` to `null` in order items; `listOrders` newest first; `getAdminByEmail` is case-insensitive.

JSON store: one file `.data/db.json`, writes serialised through a single promise chain, uploads written to `public/uploads/<uuid>.<ext>` and returned as `/uploads/<uuid>.<ext>`. `getStore()` returns the Supabase store when `process.env.SUPABASE_URL` is set (Task 4), else the JSON store at `.data/db.json`.

- [ ] **Step 1: Write the contract suite** `runStoreContract(makeStore: () => Promise<ShopStore>)` with tests:
  - `saveProduct creates slug and stock grid` — 2 colours × 3 sizes → `stock.length === 6`, all `inStock: true`, slug `qora-dubay-abaya`.
  - `duplicate names get suffixed slugs` — second save of same name → `qora-dubay-abaya-2`.
  - `listProducts hides invisible unless asked`.
  - `listProducts filters by categorySlug and onRail`.
  - `editing sizes keeps existing stock flags` — set c1/S false, add size L → c1/S still false, c1/L true.
  - `createOrder numbers from B-1001` — two orders → `B-1001`, `B-1002`.
  - `findOrderByKey and countOrdersByPhoneSince`.
  - `deleteProduct keeps order snapshots` — order referencing product; delete; `getOrder` item has `productId: null`, `name`, `colorName`, `size`, `price` unchanged.
  - `updateOrder changes status and adminNote`.
  - `getAdminByEmail is case-insensitive`.
- [ ] **Step 2:** `json-store.test.ts` runs the contract with a temp dir per test. `pnpm test` → FAIL.
- [ ] **Step 3:** Implement `json-store.ts`, `index.ts`.
- [ ] **Step 4:** `pnpm test` → PASS.
- [ ] **Step 5:** Seed (`seed.ts` data + `scripts/seed.ts` writer). Categories: Kundalik, Dubay, Bayramona, Skidka. Regions (14, `deliveryFee` in so'm): Toshkent shahri 0; Toshkent viloyati 25 000; all others 35 000 — Andijon, Buxoro, Farg'ona, Jizzax, Xorazm, Namangan, Navoiy, Qashqadaryo, Qoraqalpog'iston Respublikasi, Samarqand, Sirdaryo, Surxondaryo. 12 products, prices 350 000–900 000, 3 with `oldPrice` in Skidka, 10 `onRail`, sizes `["S","M","L","XL"]` or `["52","54","56","58"]`, 1–3 colours each (Qora `#1C1A19`, Bej `#D9C7AE`, To'q yashil `#2F4A3A`, Kulrang `#8E8A86`, Shokolad `#5A3E2E`, Oq sut `#F1ECE3`, Bordo `#5E1F2B`), a few stock cells false. Images: the script writes one SVG per product colour to `public/seed/<slug>-<colorIndex>.svg` — a flat abaya silhouette (long A-line robe with wide sleeves and a hanger hook) in that colour on transparent background, 600×1000 viewBox; `url` and `thumbUrl` both point at it. Running `pnpm seed` twice gives the same result (it overwrites).
- [ ] **Step 6:** `pnpm seed` → `.data/db.json` exists with 12 products, 14 regions; `pnpm test && pnpm typecheck` pass.
- [ ] **Step 7:** Commit `store: ShopStore, JSON store, seed`.

### Task 4: Supabase store and schema

**Files:**
- Create: `supabase/schema.sql`, `src/lib/store/supabase-store.ts`
- Modify: `src/lib/store/index.ts`
- Test: `tests/lib/store/supabase-store.test.ts` (runs the Task 3 contract only when `TEST_SUPABASE_URL` and `TEST_SUPABASE_SERVICE_ROLE_KEY` are set; otherwise `describe.skip`)

**Interfaces:**
- Consumes: `ShopStore`, contract suite.
- Produces: `createSupabaseStore(url: string, serviceRoleKey: string): ShopStore`.

- [ ] **Step 1:** `schema.sql`: tables `categories`, `products` (incl. `name_ru`, `description_ru`, `sizes text[]`), `product_colors`, `product_images` (`color_id`, `url`, `thumb_url`, `sort`), `stock` (PK `product_id, color_id, size`), `regions`, `orders` (`number text unique default 'B-' || nextval('order_number_seq')` with sequence starting 1001, `order_key text unique`), `order_items` (`product_id`/`color_id` `on delete set null`), `admins` (`email citext unique`); FKs with `on delete cascade` from colours/images/stock to products; `alter table … enable row level security` on every table and **no policies**; storage bucket `products` public-read. Seed inserts for categories and regions with the Task 3 values.
- [ ] **Step 2:** Implement the store with the service-role client (`auth: { persistSession: false }`). `saveProduct` upserts the product, deletes and re-inserts its colours' images and stock in that order; `createOrder` inserts the order then items, and deletes the order if the items insert fails; `uploadImage` puts into bucket `products` at `<uuid>.<ext>` and returns the public URL.
- [ ] **Step 3:** `getStore()` picks Supabase when `SUPABASE_URL` is set.
- [ ] **Step 4:** `pnpm test` → Supabase suite skipped, rest PASS; `pnpm typecheck` PASS. (Run against a real project once Samandar creates it.)
- [ ] **Step 5:** Commit `store: Supabase implementation and schema`.

### Task 5: Pricing, order placement, Telegram

**Files:**
- Create: `src/lib/domain/pricing.ts`, `src/lib/orders/place-order.ts`, `src/lib/orders/telegram.ts`, `src/app/actions/checkout.ts`
- Test: `tests/lib/domain/pricing.test.ts`, `tests/lib/orders/place-order.test.ts`, `tests/lib/orders/telegram.test.ts`

**Interfaces:**
- Consumes: Task 2 types/`isInStock`/`checkoutSchema`, `ShopStore`.
- Produces:

```ts
type LineProblem = { index: number; reason: "not_found" | "hidden" | "bad_option" | "out_of_stock" }
function computeOrder(lines: CartLine[], products: Map<string, Product>, region: Region):
  | { ok: true; items: OrderItem[]; itemsTotal: number; deliveryFee: number; total: number }
  | { ok: false; problems: LineProblem[] }
type PlaceOrderResult =
  | { ok: true; order: Order }
  | { ok: false; error: "invalid"; fieldErrors: Record<string, string> }
  | { ok: false; error: "unavailable"; problems: LineProblem[] }
  | { ok: false; error: "too_many" }
function placeOrder(raw: unknown, deps: { store: ShopStore; notify: (o: Order) => Promise<void>; now: () => Date }): Promise<PlaceOrderResult>
function formatOrderMessage(o: Order, siteUrl: string): string
function sendTelegram(text: string, env: { token?: string; chatId?: string }): Promise<void>
async function checkoutAction(raw: unknown): Promise<PlaceOrderResult>   // "use server"
```

Rules: price comes from the product, never the cart; `bad_option` = colour not on product or size not in `sizes`; `too_many` when the phone already has ≥ 3 orders in the last 10 minutes; non-empty `website` (honeypot) → `invalid` with `fieldErrors: {}`; an existing `orderKey` returns that order without creating another or notifying again; `notify` failure is caught and logged, the result is still `ok`. Telegram message is HTML (`parse_mode: "HTML"`, user text escaped):

```
🛍 Yangi buyurtma B-1001
👤 Malika · +998 90 123 45 67
📍 Samarqand, Registon ko'chasi 5
— Qora Dubay abaya · Qora · M × 1 = 450 000 so'm
🚚 Yetkazish: 35 000 so'm
💰 Jami: 485 000 so'm
📝 Izoh: …            (only if note not empty)
<SITE_URL>/admin/buyurtmalar/<id>
```

- [ ] **Step 1: Failing tests.**
  - `pricing.test.ts`: two lines (450 000 × 1, 380 000 × 2), region fee 35 000 → `itemsTotal 1210000`, `total 1245000`, item names/colour names copied; cart line with a fake price field is ignored; `rejects stale cart lines` — hidden product → `hidden`, missing → `not_found`, size "XXL" → `bad_option`, stock false → `out_of_stock`, all reported with correct indexes in one result.
  - `place-order.test.ts` (JSON store in temp dir, `notify` spy): happy path creates `B-1001` and calls notify once; invalid phone → `invalid` with `fieldErrors.phone`; fourth order from same phone within 10 min → `too_many`, but an order 11 min later is fine; `same orderKey returns the same order` — two calls → same `number`, notify called once, one order in store; notify throwing → still `ok`; honeypot filled → `invalid`, no order.
  - `telegram.test.ts`: message matches the template above for a fixture order; `<b>` in customer name is escaped to `&lt;b&gt;`; `sendTelegram` with no token resolves without calling `fetch` (spy).
- [ ] **Step 2:** `pnpm test` → FAIL.
- [ ] **Step 3:** Implement the four files. `checkoutAction` wires `getStore()`, `notify = o => sendTelegram(formatOrderMessage(o, SITE_URL), env)`, `now = () => new Date()`.
- [ ] **Step 4:** `pnpm test && pnpm typecheck` → PASS.
- [ ] **Step 5:** Commit `orders: pricing, placeOrder, Telegram notice`.

### Task 6: Shop pages — home rail, catalog, product page

**Files:**
- Create: `src/app/page.tsx`, `src/app/katalog/page.tsx`, `src/app/abaya/[slug]/page.tsx`, `src/components/shop/HangerRail.tsx`, `ProductCard.tsx`, `ProductOptions.tsx`, `Gallery.tsx`
- Test: `tests/components/ProductOptions.test.tsx`, `tests/components/HangerRail.test.tsx`

**Interfaces:**
- Consumes: `getStore()`, `isInStock`, `colorAvailable`, `productAvailable`, `mainImage`, `formatSom`; `useCart().add(line)` from Task 7 (render the button against a prop `onAdd(line: CartLine)` so this task does not depend on Task 7; Task 7 passes `useCart().add`).
- Produces: `<HangerRail products={Product[]} />`, `<ProductCard product={Product} />`, `<ProductOptions product={Product} onAdd={(l: CartLine) => void} />`, `<Gallery images={ImageRef[]} alt={string} />`.

- [ ] **Step 1: Failing component tests.**
  - `ProductOptions`: first available colour preselected; clicking colour "Bej" calls through so `Gallery` shows Bej's first image `src`; size S for Qora is rendered `disabled` with `aria-disabled` and line-through; with no size chosen the add button says "Razmerni tanlang" and is disabled; choosing M and pressing "Savatga qo'shish" calls `onAdd({productId, colorId:"c1", size:"M", qty:1})`; a product with all stock false shows "Tugadi" and no enabled add button.
  - `HangerRail`: renders one `link` per product pointing to `/abaya/<slug>` with accessible name `"<name>, <price>"`; each shows the price tag text `formatSom(price)`; uses `railImage` when set, else `mainImage(...).thumbUrl`.
- [ ] **Step 2:** `pnpm test` → FAIL.
- [ ] **Step 3: HangerRail.** A thin horizontal rail line (gold-grey gradient, 2 px) across the top; items hang from it: an SVG hanger hook (stroke `--muted`), a small white price tag on a string (`formatSom`, 11–12 px, letter-spaced), and the abaya image in a tall frame (aspect 3/5, transparent background so silhouettes / cut-outs float; photos get a soft rounded top). Hover/focus: the item rotates around the hook (`transform-origin: top center`, keyframes −3° → 3° → −1.5° → 0 over 1.2 s) and lifts 4 px. Container scrolls horizontally with `scroll-snap-type: x proximity`, hidden scrollbar, drag-to-scroll with the mouse, vertical wheel mapped to horizontal while hovered; left/right arrow buttons on ≥ 768 px; a thin progress bar under the rail. Under it, left: "— Abayani tanlang · yaqindan ko'rish uchun bosing"; right: slogan "Dubay sifati. Sizning o'lchamingizda." + link "Katalogga o'tish →". Reduced motion: no sway, no drift.
- [ ] **Step 4: Home page.** Hero = rail of `onRail` products (≤ 12) under the header on a full-height cream section; then "Turkumlar" (4 tiles linking to `/katalog?turkum=<slug>`), "Yangi kelganlar" (8 newest `ProductCard`s), `#biz` short about block (501 ming obunachi, Dubay abayalari), `#aloqa` Instagram/Telegram buttons. `export const revalidate = 60`.
- [ ] **Step 5: Catalog.** Category chips (Hammasi + categories), sort select (`yangi` default, `arzon`, `qimmat`), responsive grid 2 cols → 3 → 4. `ProductCard`: thumb, name, price, struck old price, "Tugadi" badge when `!productAvailable`. Empty state "Bu turkumda hozircha abaya yo'q".
- [ ] **Step 6: Product page.** Two-column ≥ 1024 px, stacked on phone: `Gallery` (swipe with scroll-snap, thumbnails, click/Enter opens full-screen view, Esc closes) and `ProductOptions` (colour swatches with names, sizes, qty 1–10 stepper, price/old price, add button, collapsible "Razmer jadvali" with S/M/L/XL ↔ 52/54/56/58 and height ranges, description). Hidden or missing slug → `notFound()`. `generateMetadata` with name, price, first image.
- [ ] **Step 7:** `pnpm test && pnpm typecheck && pnpm lint` → PASS; `pnpm seed && pnpm dev`, open `/`, `/katalog`, one product — renders without console errors.
- [ ] **Step 8:** Commit `shop: hanger rail home, catalog, product page`.

### Task 7: Cart, checkout, thank-you page

**Files:**
- Create: `src/lib/domain/cart.ts`, `src/components/shop/CartProvider.tsx`, `src/components/shop/CheckoutForm.tsx`, `src/app/savat/page.tsx`, `src/app/rahmat/[number]/page.tsx`
- Modify: `src/app/layout.tsx` (wrap in `CartProvider`), `Header.tsx` (live count), product page (pass `useCart().add`)
- Test: `tests/lib/domain/cart.test.ts`, `tests/components/CheckoutForm.test.tsx`

**Interfaces:**
- Consumes: `checkoutAction`, `PlaceOrderResult`, `LineProblem`, `formatSom`.
- Produces: `cartReducer(state: CartLine[], action: { type: "add"; line: CartLine } | { type: "setQty"; index: number; qty: number } | { type: "remove"; index: number } | { type: "clear" }): CartLine[]`; `useCart(): { lines: CartLine[]; count: number; add; setQty; remove; clear }` persisted in `localStorage["barno-cart-v1"]` (read wrapped in try/catch, invalid JSON → empty).

- [ ] **Step 1: Failing tests.** `cart.test.ts`: adding same product+colour+size merges qty; qty capped at 10; `setQty(i, 0)` removes the line; different size is a new line. `CheckoutForm.test.tsx` (action mocked): region select shows "Yetkazib berish: 35 000 so'm" and the total updates; region with fee 0 shows "Yetkazib berish: bepul"; submit button is disabled while the action is pending (double tap → action called once); `unavailable` result marks the right line with "Bu razmer tugadi" / "Bu abaya endi sotuvda yo'q" and a "Savatdan olib tashlash" button; `invalid` result shows field messages under inputs; success clears the cart and routes to `/rahmat/B-1001`.
- [ ] **Step 2:** `pnpm test` → FAIL.
- [ ] **Step 3:** Implement. The cart page loads current products and regions on the server and passes them in, so lines show live name, image, colour, size, price, and the subtotal. `orderKey` = `crypto.randomUUID()` created once per checkout form mount. Form fields: Ism, Telefon (`inputMode="tel"`, placeholder `90 123 45 67`, prefix "+998"), Viloyat (select), Manzil, Izoh (ixtiyoriy), hidden honeypot `website` (visually hidden, `tabIndex={-1}`, `autoComplete="off"`). Empty cart → "Savat bo'sh" + link to catalog. `too_many` → "Siz yaqinda buyurtma bergansiz. Barno tez orada qo'ng'iroq qiladi."
- [ ] **Step 4: Thank-you page** reads the order by number and shows: "Rahmat! Buyurtmangiz qabul qilindi", number, total, "Barno tez orada sizga qo'ng'iroq qiladi", Telegram link. Unknown number → `notFound()`. Shows no phone or address (number is guessable).
- [ ] **Step 5:** `pnpm test && pnpm typecheck && pnpm lint` → PASS. In `pnpm dev`: add two items, order to Samarqand, see `B-1001` thank-you page and the Telegram text in the server log.
- [ ] **Step 6:** Commit `shop: cart, checkout, thank-you page`.

### Task 8: Admin login

**Files:**
- Create: `src/lib/auth/password.ts`, `src/lib/auth/session.ts`, `src/lib/auth/current-admin.ts`, `src/app/admin/login/page.tsx`, `src/app/admin/login/actions.ts`, `src/app/admin/layout.tsx`, `src/app/admin/page.tsx`, `scripts/create-admin.ts`
- Test: `tests/lib/auth/password.test.ts`, `tests/lib/auth/session.test.ts`

**Interfaces:**
- Produces: `hashPassword(pw: string): Promise<string>` (format `scrypt$<saltHex>$<hashHex>`, Node `crypto.scrypt`, 16-byte salt, 64-byte key); `verifyPassword(pw: string, stored: string): Promise<boolean>` (`timingSafeEqual`); `signSession(p: { adminId: string; exp: number }, secret: string): string` (`base64url(json).base64url(hmacSha256)`); `verifySession(token: string, secret: string, nowMs: number): { adminId: string } | null`; `requireAdmin(): Promise<Admin>` (reads cookie `barno_admin`, redirects to `/admin/login` when missing/invalid); `loginAction(form: FormData)`, `logoutAction()`.

- [ ] **Step 1: Failing tests.** password: hash then verify true; wrong password false; two hashes of the same password differ. session: round-trip returns `adminId`; tampered payload → null; wrong secret → null; expired (`exp < now`) → null; garbage string → null.
- [ ] **Step 2:** `pnpm test` → FAIL.
- [ ] **Step 3:** Implement. Cookie: `httpOnly`, `sameSite: "lax"`, `secure` in production, `path: "/admin"`, 30 days. `SESSION_SECRET` missing in production → throw at startup of the action with a clear message. Wrong login → wait 600 ms, "Email yoki parol noto'g'ri". Admin layout calls `requireAdmin()` (login page sits outside the guard via its own layout segment or path check), shows bottom tab bar on phone / side nav on desktop: Buyurtmalar, Mahsulotlar, Turkumlar, Yetkazish, Chiqish. `/admin` redirects to `/admin/buyurtmalar`. All admin pages `export const dynamic = "force-dynamic"` and `robots: noindex`. `scripts/create-admin.ts <email> <password>` hashes and calls `createAdmin` on `getStore()`.
- [ ] **Step 4:** `pnpm test && pnpm typecheck` PASS; `pnpm admin:create barno@example.com <test-password>` then log in at `/admin/login` in dev; `/admin/mahsulotlar` without cookie redirects to login.
- [ ] **Step 5:** Commit `admin: login and session`.

### Task 9: Admin products (colours, photos, stock grid)

**Files:**
- Create: `src/lib/images/resize.ts`, `src/components/admin/ProductForm.tsx`, `ColorEditor.tsx`, `StockGrid.tsx`, `ImageUploader.tsx`, `ConfirmButton.tsx`, `src/app/admin/mahsulotlar/page.tsx`, `yangi/page.tsx`, `[id]/page.tsx`, `actions.ts`
- Modify: `next.config.ts` (server actions body limit `8mb`)
- Test: `tests/lib/images/resize.test.ts`, `tests/components/StockGrid.test.tsx`, `tests/components/ProductForm.test.tsx`

**Interfaces:**
- Consumes: `productInputSchema`, `fullStockGrid`, `ShopStore.saveProduct/deleteProduct/uploadImage`, `requireAdmin`.
- Produces: `resizeImage(file: File, maxSide: number, quality?: number): Promise<Blob>` (WebP; throws `ImageDecodeError` when the browser cannot decode); `uploadImageAction(form: FormData): Promise<ImageRef>` (fields `full`, `thumb`); `saveProductAction(input: ProductInput, id?: string): Promise<{ ok: true; id: string } | { ok: false; fieldErrors: Record<string, string> }>`; `deleteProductAction(id: string)`; `<StockGrid colors sizes value onChange />`; `<ConfirmButton message onConfirm>`.

- [ ] **Step 1: Failing tests.** `resize.test.ts` (mock `createImageBitmap` and `OffscreenCanvas`/canvas): 4000×3000 → drawn at 1600×1200; 800×600 stays 800×600; `resizeImage rejects undecodable file` — `createImageBitmap` rejects → throws `ImageDecodeError`. `StockGrid.test.tsx`: renders rows per colour and columns per size, toggling a cell calls `onChange` with that cell flipped; "Rang tugadi" sets the whole row `false`. `ProductForm.test.tsx`: adding a size column keeps earlier flags; removing a colour removes its row; submit with a colour without photos shows "Har rangga kamida bitta rasm" and does not call the action.
- [ ] **Step 2:** `pnpm test` → FAIL.
- [ ] **Step 3:** Implement. List page: search by name, rows with thumb, name, price, status chip (Ko'rinadi / Yashirin / Tugadi), "+ Yangi abaya" button fixed at the bottom on phone. Form in this order: Asosiy (nom, narx, eski narx, turkum, ta'rif); Razmerlar (chips + add input; presets "S M L XL" and "52 54 56 58"); Ranglar (`ColorEditor`: name, preset swatches from the seed palette + custom picker, photo uploader with reorder by ↑/↓ buttons and remove); Bor/tugadi (`StockGrid`, horizontally scrollable on phone, first column sticky); Ko'rinish (Relsda ko'rsatish, Yashirish, optional rail PNG). `ImageUploader`: `accept="image/*"`, multiple, per file `resizeImage(f,1600)` and `resizeImage(f,600)`, upload one file per request, show progress and per-file errors (decode error text from Global Review Focus #4). Save shows "Saqlandi" toast and stays on the page; delete via `ConfirmButton` "Bu abayani o'chirasizmi? Eski buyurtmalarda u saqlanib qoladi." Actions call `requireAdmin()` first and `revalidatePath("/")`, `/katalog`, `/abaya/<slug>` after save/delete.
- [ ] **Step 4:** `pnpm test && pnpm typecheck && pnpm lint` PASS. In dev at 375 px: create an abaya with 2 colours and photos from disk, mark one cell sold out, see it on the shop with the colour switch and the struck size.
- [ ] **Step 5:** Commit `admin: products with colours, photos and stock grid`.

### Task 10: Admin orders, categories, delivery prices

**Files:**
- Create: `src/app/admin/buyurtmalar/page.tsx`, `[id]/page.tsx`, `actions.ts`; `src/app/admin/turkumlar/page.tsx`, `actions.ts`; `src/app/admin/yetkazish/page.tsx`, `actions.ts`
- Test: `tests/app/admin-actions.test.ts`

**Interfaces:**
- Consumes: `ShopStore`, `requireAdmin`, `ORDER_STATUS_LABELS`, `formatSom`, `formatPhone`.
- Produces: `updateOrderAction(id: string, patch: { status?: OrderStatus; adminNote?: string })`; `saveCategoryAction(c)`; `deleteCategoryAction(id)`; `saveRegionsAction(regions: Region[])`.

- [ ] **Step 1: Failing tests** (store = JSON temp, `requireAdmin` mocked): `saveRegionsAction` rejects a negative or non-integer fee with "Narx noto'g'ri"; `deleteCategoryAction` on a category that has products sets those products' `categoryId` to null (they stay in the shop); `updateOrderAction` without admin → redirect thrown.
- [ ] **Step 2:** `pnpm test` → FAIL.
- [ ] **Step 3:** Implement. Orders list: status filter chips with counts, cards (number, time "bugun 14:32", name, `tel:` link, region, total, status chip); new orders highlighted. Order page: items with thumbs, colour, size, qty, prices, delivery, total, address, customer note, status buttons in sequence (Tasdiqlash → Yuborildi → Yakunlandi, plus Bekor qilish with confirm), admin note textarea with save, buttons "Qo'ng'iroq qilish" (`tel:`) and "Telegram'da yozish" (`https://t.me/+998…`). Categories: list with rename inline, ↑/↓ sort, add, delete with confirm. Yetkazish: 14 rows, number input per region with "so'm" suffix, one "Saqlash" button.
- [ ] **Step 4:** `pnpm test && pnpm typecheck && pnpm lint` PASS; in dev move `B-1001` through all statuses; change Samarqand to 40 000 and see it on checkout.
- [ ] **Step 5:** Commit `admin: orders, categories, delivery prices`.

### Task 11: SEO, polish, deploy guide, full check

**Files:**
- Create: `src/app/sitemap.ts`, `robots.ts`, `opengraph-image.tsx`, `not-found.tsx`, `README.md`
- Test: `tests/app/sitemap.test.ts`

- [ ] **Step 1: Failing test:** `sitemap()` lists `/`, `/katalog`, and `/abaya/<slug>` for every visible product, none for hidden; `robots()` disallows `/admin`.
- [ ] **Step 2:** `pnpm test` → FAIL; implement; → PASS.
- [ ] **Step 3:** OG image 1200×630: cream background, "Abays by Barno" serif, "Abayalar dunyosi" subtitle. Root metadata: title template `%s · Abays by Barno`, description "Dubay abayalari — saytdan buyurtma bering, O'zbekiston bo'ylab yetkazib beramiz." 404 page in Uzbek with link home.
- [ ] **Step 4:** README (Uzbek): local run (`pnpm i`, `pnpm seed`, `pnpm admin:create`, `pnpm dev`); production setup step by step — Supabase project → run `supabase/schema.sql` → copy URL and service-role key; BotFather → bot token, Barno writes to the bot, get `chat_id` via `getUpdates`; Vercel import repo → env vars → deploy; `pnpm admin:create` against production env; domain; how Barno adds an abaya (5 steps).
- [ ] **Step 5: Full check** with `pnpm build && pnpm start` in the browser at 375 × 812 and 1440 × 900: home rail (hover sway, drag, keyboard Tab through items), catalog filter/sort, product colour switch and sold-out size, cart → checkout → thank-you, admin create/edit/delete product, order status flow, delivery price change; Lighthouse mobile on `/` and a product page: Performance ≥ 90, Accessibility ≥ 95, CLS < 0.1. Fix what fails.
- [ ] **Step 6:** `pnpm test && pnpm typecheck && pnpm lint && pnpm build` PASS. Commit `seo, readme, final polish`.

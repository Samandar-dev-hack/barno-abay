# Abays by Barno — onlayn do'kon

<p>
  <img src="https://img.shields.io/badge/Next.js-16-000000?style=flat-square&logo=nextdotjs&logoColor=white" alt="Next.js 16">
  <img src="https://img.shields.io/badge/React-19-20232A?style=flat-square&logo=react&logoColor=61DAFB" alt="React 19">
  <img src="https://img.shields.io/badge/Supabase-3FCF8E?style=flat-square&logo=supabase&logoColor=white" alt="Supabase">
  <img src="https://img.shields.io/badge/Tailwind_CSS-4-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white" alt="Tailwind CSS 4">
  <img src="https://img.shields.io/badge/TypeScript-3178C6?style=flat-square&logo=typescript&logoColor=white" alt="TypeScript">
  <img src="https://img.shields.io/badge/Vitest-6E9F18?style=flat-square&logo=vitest&logoColor=white" alt="Vitest">
</p>

**In English:** an online store for the abaya brand Abays by Barno. Customers browse the catalog, pick a colour and
size, and order right on the site. The owner manages products, photos, stock, delivery prices by region and orders
from a phone-friendly admin panel, and gets every new order in Telegram. A built-in AI studio turns a quick phone
snapshot into a clean product photo on a hanger.

| Part | Stack |
|---|---|
| Shop and admin panel | Next.js 16 (App Router), React 19, Tailwind CSS 4, Zod |
| Data and images | Supabase (PostgreSQL + Storage); local JSON fallback for development |
| Notifications | Telegram bot |
| AI product photos | Google Gemini |
| Quality | Vitest, Testing Library, ESLint, TypeScript strict checks |

---

Instagram'dagi barno_abayas uchun sayt: mijozlar abayani tanlab, rang va razmerini belgilab, saytning o'zidan buyurtma beradi.
Barno esa mahsulotlarni, rasmlarni, bor/tugadi holatini, yetkazish narxlarini va buyurtmalarni telefonidan boshqaradi.

- Dizayn va qarorlar: `docs/superpowers/specs/2026-12-16-barno-abayas-design.md`
- Qurish rejasi: `docs/superpowers/plans/2026-12-16-barno-abayas-shop.md`

## Kompyuterda ishga tushirish

Node 20+ va pnpm kerak.

```bash
pnpm install
pnpm seed
pnpm dev
```

Windows PowerShell'da `pnpm ...` "running scripts is disabled on this system" xatosini bersa, buyruqlarni
`pnpm.cmd` bilan yozing: `pnpm.cmd install`, `pnpm.cmd seed`, `pnpm.cmd dev`.

- Sayt: http://localhost:3000
- Panel: http://localhost:3000/admin — demo admin `pnpm seed` paytida yaratiladi (email va parol `scripts/seed.ts` da).
- Supabase sozlanmagan bo'lsa, ma'lumotlar `.data/db.json` da, yuklangan rasmlar `public/uploads/` da saqlanadi.
- Telegram sozlanmagan bo'lsa, buyurtma xabari server logiga chiqadi.

Tekshiruvlar:

```bash
pnpm test
pnpm typecheck
pnpm lint
pnpm build
```

## Internetga chiqarish (production)

Akkauntlarni Barno yoki Samandar ochadi. Taxminan 30–40 daqiqa ish.

### 1. Supabase (ma'lumotlar bazasi va rasmlar)

1. https://supabase.com da yangi loyiha oching (region: Frankfurt yoki yaqinrog'i).
2. **SQL Editor** → `supabase/schema.sql` faylining hammasini qo'yib, **Run** bosing. Jadvallar, `products` rasm papkasi,
   4 ta turkum va 14 ta viloyat yaratiladi.
3. **Project Settings → API** dan `Project URL` va `service_role` kalitini oling. `service_role` kalit maxfiy:
   uni hech kimga yubormang va brauzer kodiga qo'ymang (u faqat serverda ishlatiladi).

### 2. Telegram bot (buyurtma xabarlari)

1. Telegramda @BotFather → `/newbot` → nom bering → bot **token**ini oling.
2. Barno o'z Telegramidan yangi botga `/start` deb yozsin.
3. Brauzerda `https://api.telegram.org/bot<TOKEN>/getUpdates` oching va `"chat":{"id":...}` raqamini oling — bu `TELEGRAM_CHAT_ID`.

### 3. Vercel (sayt)

1. Kodni GitHub'ga joylang va https://vercel.com da **Import Project** qiling.
2. **Environment Variables**:

| Nomi | Qiymati |
|---|---|
| `SITE_URL` | `https://sizning-domeningiz.uz` |
| `SESSION_SECRET` | kamida 32 belgili tasodifiy matn |
| `SUPABASE_URL` | Supabase `Project URL` |
| `SUPABASE_SERVICE_ROLE_KEY` | Supabase `service_role` kalit |
| `TELEGRAM_BOT_TOKEN` | BotFather bergan token |
| `TELEGRAM_CHAT_ID` | Barnoning chat id raqami |
| `GEMINI_API_KEY` | AI studiya rasmi uchun kalit (pastda, 3a) |

3. **Deploy**. Keyin domenni **Settings → Domains** dan ulang.

### 3a. AI studiya rasmi (Gemini)

Telefonda olingan qiyshiq yoki xonada tushgan rasmni AI ilgichdagi toza rasmga aylantiradi.

1. https://aistudio.google.com da Google akkaunt bilan kiring → **Get API key** → **Create API key**.
2. Billing (to'lov kartasi) ulang: rasm yaratishda bepul limit yo'q, bitta rasm taxminan 0,05 $.
3. Kalitni Vercel'da `GEMINI_API_KEY` ga, kompyuterda sinash uchun `.env.local` ga yozing. Kalit maxfiy, faqat serverda.
4. Boshqa model kerak bo'lsa `GEMINI_IMAGE_MODEL` (standart: `gemini-nano-banana-3`).

### 4. Barno uchun admin akkaunt

Kompyuterda `.env.local` faylga yuqoridagi Supabase qiymatlarini yozib:

```bash
pnpm admin:create barno@pochta.uz "uzun-va-murakkab-parol"
```

Shu buyruq bilan yordamchi uchun ham alohida akkaunt qo'shish mumkin. Kirish 30 kun saqlanadi; hamma
qurilmalardan chiqarib yuborish kerak bo'lsa (masalan, telefon yo'qolsa), Vercel'da `SESSION_SECRET` ni yangisiga
almashtirib qayta deploy qiling.

### 5. Ishga tushirishdan oldin

- Supabase uchun store testlarini sinov loyihasida yurgizing:
  `TEST_SUPABASE_URL=... TEST_SUPABASE_SERVICE_ROLE_KEY=... pnpm test` (bu sinov loyihasidagi jadvallarni tozalaydi —
  asosiy loyihada yurgizmang).
- `src/components/shop/Footer.tsx` dagi telefon raqami va ish vaqtini Barnoning haqiqiysiga almashtiring.
- Namuna abayalar (siluetlar) faqat kompyuterdagi demo uchun; productionda Barno o'z abayalarini panel orqali qo'shadi.

## Barno yangi abayani qanday qo'shadi

1. Telefonda `sayt/admin` ni oching va kiring.
2. **Mahsulotlar → + Yangi abaya**.
3. Nomi, narxi (skidka bo'lsa eski narxi ham) va turkumini yozing.
4. **+ Rang qo'shish** → rangni tanlang → **Rasm qo'shish** bilan shu rangdagi rasmlarni yuklang (birinchisi asosiy rasm).
   Har rang uchun takrorlang.
   Rasm xunuk chiqsa, rasm ustidagi **✨ AI** → **Model** tanlang (saytdagi chiroyli abayalardan biri) →
   **Chiroyli qilish**. Asl va AI rasmni solishtiring: naqsh va bezaklar bir xil bo'lsa **Qabul qilish** —
   AI rasm asosiy bo'ladi, asl rasm undan keyin qoladi.
5. **Bor / tugadi** jadvalida yo'q razmerlarning belgisini olib tashlang va **Saqlash** ni bosing.

Buyurtma kelganda Telegramga xabar keladi; panelda **Buyurtmalar** bo'limida uni tasdiqlash, yuborildi va yakunlandi
deb belgilash mumkin.

# Abays by Barno — onlayn do'kon sayti (dizayn)

Sana: 2026-12-16 · Buyurtmachi: Samandar (Barno uchun) · Holat: tasdiqlash kutilmoqda

## 1. Nima va nega

@barno_abayas — Instagram'da 501 ming obunachili abaya do'koni (tasdiqlangan profil). Hozir buyurtmalar
Instagram izohlari/DM va Telegram (t.me/barno_abayass) orqali qo'lda olinadi. Barnoning yana ikki biznesi bor:
@barno_obuv, @barnohome.

Maqsad: mijoz Instagram'dagi "narxi qancha?" yozishmalarisiz **saytdan o'zi abaya tanlab, razmer/rangini
belgilab, buyurtma bera olsin**, Barno esa mahsulotlarni **o'zi telefondan** qo'shib-yangilab borsin.

Ilhom manbai — Samandar yuborgan video: oq fonli minimal do'kon, kiyimlar bitta gorizontal rels bo'ylab
ilgichlarda osilib turadi, har birida kichik narx yorlig'i; sichqoncha olib borilsa kiyim tebranadi, bosilsa
yaqindan ochiladi; o'ng pastda qisqa shior va "Shop the Collection →", chapda "Hover a piece · click to look closer".

Muvaffaqiyat: Instagram bio'dagi havola orqali kelgan mijoz telefonda 1 daqiqada buyurtma bera oladi,
buyurtma bir zumda Barnoning Telegram'iga keladi; Barno yangi abayani 2–3 daqiqada qo'sha oladi.

## 2. Maqsadlar / maqsad emas / muvaffaqiyatsizlik belgisi

**Maqsadlar**
- "Ajoyib", premium ko'rinish: videodagi rels g'oyasi abayalarga moslashgan bosh sahifa.
- Katalog, mahsulot sahifasi, savat, buyurtma berish.
- Barno uchun telefonbop boshqaruv paneli: mahsulot qo'shish/tahrirlash/yashirish, "tugadi", skidka, buyurtmalar.
- Har yangi buyurtma Barnoning Telegram'iga xabar bo'lib keladi.

**Maqsad emas (1-versiyada)**
- Onlayn to'lov (Click/Payme) — keyin qo'shiladi. Hozir: Barno qo'ng'iroq qilib tasdiqlaydi, to'lov naqd yoki kartaga.
- Mijoz akkaunti / login, sevimlilar, sharhlar.
- Ombor sonini aniq yuritish (faqat "bor / tugadi").
- Ruscha tarjima (tuzilma tayyor bo'ladi, matn keyin).
- @barno_obuv va @barnohome do'konlari.

**Muvaffaqiyatsizlik belgisi (ishlasa ham yomon)**
- Telefonda sekin ochiladi yoki rels telefonda noqulay.
- Barno panelni tushunmay, yana Samandarga "qo'shib ber" deb yozadi.
- Buyurtma kelmay qoladi (Telegram xabari jim yo'qolishi) — buyurtma har doim bazada saqlanadi, xabar ikkinchi darajali.
- Narxni brauzerda o'zgartirib arzon buyurtma berish mumkin bo'lishi.

## 3. Cheklovlar

- Tokzor-mramor repo'siga aloqasi yo'q: alohida papka `C:\Users\Админ\Desktop\barno-abayas`, alohida git repo.
- Mahsulot rasmlarini Instagram'dan olib bo'lmaydi (login talab qiladi) — haqiqiy rasm/narxni Barno beradi,
  ungacha namuna ma'lumotlar (seed).
- Akkauntlarni (Vercel, Supabase, Telegram bot) Samandar yoki Barno ochadi; Claude ochmaydi, yo'l-yo'riq beradi.
- Narxlar so'mda, butun son, ko'rinishi `450 000 so'm`.
- Til: o'zbekcha lotin. Telefon: `+998 XX XXX XX XX`.
- Arzon: boshida bepul tariflar; trafik oshsa oyiga ~20–25$.

## 4. Yondashuvlar (tanlov qilingan)

| | Yondashuv | Afzallik | Kamchilik |
|---|---|---|---|
| **A ✔** | O'z sayti + telefon uchun boshqaruv paneli | Dizayn to'liq bizda; panel tushunarli; tahrirlash oson | Ko'proq qurish ishi |
| B | Telegram bot orqali mahsulot qo'shish | Barno uchun eng tanish | Tahrirlash/o'chirish noqulay, ko'p mahsulotda chalkash |
| C | Shopify / Tilda | Tez, panel tayyor | Oylik 30–40$, rels dizayni deyarli imkonsiz, mahalliy to'lov/Telegram yomon |

Samandar **A** ni tanladi (2026-12-16).

## 5. Texnik tanlovlar (Claude'ning qarori)

- **Next.js (App Router) + TypeScript + Tailwind CSS**, Vercel'da.
- **Supabase**: Postgres (ma'lumotlar), Storage (rasmlar). Admin kirishi saytning o'z `admins` jadvali orqali
  (email + parol xeshi, imzolangan cookie) — mahalliy demo va production'da bir xil ishlaydi; bazaga faqat server
  ulanadi, RLS hamma ochiq kirishni yopadi.
- **Mahalliy demo**: Supabase sozlanmagan bo'lsa ma'lumotlar `.data/db.json` faylida, rasmlar `public/uploads` da —
  akkauntlarsiz ham to'liq sinab ko'rish mumkin.
- **Telegram Bot API**: buyurtma xabari Barnoning chatiga (`TELEGRAM_BOT_TOKEN`, `TELEGRAM_CHAT_ID`).
- Rasmlar yuklashda brauzerda kichraytiriladi (eng uzun tomoni ~1600px, WebP) — telefondan 5–10 MB rasm
  yuklanmasin va trafik tejalsin.
- Animatsiya: CSS transform/transition (kerak bo'lsa Framer Motion); `prefers-reduced-motion` hurmat qilinadi.

## 6. Mijoz ko'radigan qism

**Bosh sahifa**
- Tepada: "Abays by Barno" logotipi, menyu (Katalog, Biz haqimizda, Aloqa), savat belgisi soni bilan.
- **Rels (hero):** ingichka kumush/oltinrang rels, unda 8–12 ta "relsda" belgilangan abaya ilgichda osilgan,
  har birida narx yorlig'i. Kursor ustiga kelsa abaya yengil tebranadi va biroz kattalashadi; bosilsa mahsulot
  sahifasi ochiladi. Kompyuterda rels sichqoncha harakati/scroll bilan sekin suriladi; telefonda barmoq bilan
  suriladi (scroll-snap). Pastda: "Abayani tanlang · yaqindan ko'rish uchun bosing".
- Abaya rasmi relsda **ilgichga osilgan uzun karta** ko'rinishida chiqadi (oddiy rasm ham chiroyli turadi). Agar
  Barno fonsiz PNG yuklasa ("rels rasmi" maydoni), relsda o'sha ko'rinadi — videodagidek.
- Shior bloki (o'ng pastda): masalan "Dubay sifati. Sizning o'lchamingizda." + "Katalogga o'tish →".
- Pastroqda: turkumlar (Kundalik, Dubay, Bayramona, Skidka), "Yangi kelganlar" to'ri, Instagram/Telegram bloki.
- Ranglar: oq va krem fon, qora matn, oltinrang aksent; nafis serif sarlavhalar + toza sans matn.

**Katalog** — turkum bo'yicha filtr, narx bo'yicha saralash, abaya kartalari (rasm, nom, narx, eski narx chizilgan,
"Tugadi" yorlig'i).

**Mahsulot sahifasi** — rasmlar galereyasi (telefonda suriladi, bosilsa kattalashadi), nom, narx, ta'rif, rang
tanlash (rang doirachalari), razmer tanlash, soni, "Savatga qo'shish". **Rang tanlansa galereya o'sha rang
rasmlariga almashadi.** Tanlangan rangda tugagan razmerlar chizilgan va bosilmaydi; rangning hamma razmeri
tugagan bo'lsa rang doirachasi "tugadi" ko'rinishida. Hamma rang tugasa — butun abaya "Tugadi". Razmer jadvali
(bo'y/razmer) ochiladigan blok.

**Savat va buyurtma** — savat brauzerda saqlanadi (localStorage). Buyurtma formasi: ism, telefon (+998),
viloyat (ro'yxat), manzil, izoh (ixtiyoriy). Viloyat tanlanganda **yetkazib berish narxi** va **jami summa**
(mahsulotlar + yetkazish) darhol ko'rinadi; narxi 0 bo'lgan viloyatda "Yetkazib berish: bepul". "Buyurtma
berish" → rahmat sahifasi buyurtma raqami va summa bilan ("Barno tez orada qo'ng'iroq qiladi").

**Pastki qism** — Instagram, Telegram, telefon, ish vaqti.

## 7. Barnoning boshqaruv paneli (`/admin`)

- Kirish: email + parol (Supabase Auth). Ro'yxatdan o'tish yo'q — akkauntni bir marta Samandar yaratadi.
- **Mahsulotlar:** ro'yxat (asosiy rasm, nom, narx, holat). "Yangi abaya" — qadamlar bir sahifada:
  1. Nom, ta'rif, narx, eski narx (skidka uchun, ixtiyoriy), turkum, razmerlar ro'yxati (S/M/L/XL yoki erkin
     matn, masalan "52-54"), "Relsda ko'rsatish", "Yashirish".
  2. **Ranglar:** "Rang qo'shish" → rang nomi ("Qora"), rang doirachasi (tayyor ranglardan yoki tanlab),
     shu rangning rasmlari (bir nechta, tartibini surish). Kamida bitta rang majburiy.
  3. **Bor/tugadi jadvali:** satrlar — ranglar, ustunlar — razmerlar, har katakda "bor" belgisi (boshida hammasi
     bor). Bitta bosish bilan belgini olib tashlash. "Rang tugadi" tugmasi butun satrni o'chiradi.
  Tahrirlash va o'chirish (o'chirishda tasdiq so'raladi).
- **Turkumlar:** qo'shish, nomini o'zgartirish, tartibi.
- **Yetkazib berish:** viloyatlar ro'yxati (14 ta: Toshkent shahri, Toshkent viloyati, … Qoraqalpog'iston), har
  biri uchun narx (so'm; 0 = bepul). Barno narxlarni o'zi o'zgartiradi.
- **Buyurtmalar:** ro'yxat (yangilari tepada), holat: Yangi → Tasdiqlandi → Yuborildi → Yakunlandi / Bekor.
  Telefon raqami bosilsa qo'ng'iroq qiladi.
- Panel telefon uchun yasalgan: katta tugmalar, bitta ustun, oddiy o'zbekcha so'zlar.

## 8. Ma'lumotlar

- `categories` (id, name, slug, sort)
- `products` (id, slug, name, description, price, old_price?, category_id, sizes[], on_rail,
  rail_image_path?, is_visible, sort, created_at)
- `product_colors` (id, product_id, name, hex, sort)
- `product_images` (id, product_id, color_id, path, sort) — har rasm bitta rangga tegishli; rangning birinchi
  rasmi o'sha rangning asosiy rasmi, birinchi rangning birinchi rasmi — mahsulotning asosiy rasmi.
- `stock` (product_id, color_id, size, in_stock) — rang × razmer kataklari. "Tugadi" holati shundan hisoblanadi.
- `regions` (id, name, delivery_fee, sort)
- `orders` (id, number — odam o'qiy oladigan, masalan `B-1042`, customer_name, phone, region_name,
  delivery_fee, items_total, total, address, note, admin_note, status, created_at) — viloyat nomi va yetkazish
  narxi buyurtma paytidagi nusxa.
- `order_items` (id, order_id, product_id, color_id, name, color_name, size, price, qty) — nom, rang va narx
  buyurtma paytidagi nusxa.

## 9. Muhim qoidalar

- Buyurtma summasini **server** bazadagi narxlardan va viloyatning yetkazish narxidan hisoblaydi; brauzerdan
  kelgan narxga ishonilmaydi. Yashirilgan mahsulotga yoki "bor" belgisi yo'q rang × razmerga buyurtma qabul
  qilinmaydi (mijozga qaysi biri tugagani aytiladi, savatdan olib tashlash taklif qilinadi).
- Telegram xabarida: buyurtma raqami, mijoz, telefon, viloyat va manzil, har qator (nom, rang, razmer, soni,
  narx), yetkazish narxi, jami summa, panelga havola.
- Buyurtma avval bazaga yoziladi, keyin Telegram'ga yuboriladi; Telegram ishlamasa ham buyurtma yo'qolmaydi
  (panelda ko'rinadi).
- Supabase RLS: hamma faqat ko'rinadigan mahsulot/turkum/rasmni o'qiy oladi; buyurtmani faqat server yozadi;
  yozish/tahrirlash faqat admin.
- Spamdan himoya: yashirin "honeypot" maydon va bir telefondan qisqa vaqtda ko'p buyurtmani cheklash.
- Telefon raqami tekshiriladi (`+998` va 9 raqam).

## 10. Samandarning javoblari (2026-12-16)

- Yetkazib berish narxi **viloyatga qarab**, Barno panelda o'zi belgilaydi.
- Har rang **alohida rasmlarga** va rang × razmer bo'yicha **alohida "bor/tugadi"** holatiga ega.

## 11. Claude'ning qarorlari (tekshiruvdan keyin)

- **Panelga kiruvchilar:** bir nechta admin akkaunt bo'lishi mumkin (Barno + yordamchisi), hammasining huquqi bir
  xil; rollar 1-versiyada yo'q. Yangi akkauntni Samandar Supabase'da qo'shadi.
- **Buyurtmani o'zgartirish:** 1-versiyada Barno buyurtma holatini va o'zining ichki izohini ("razmerni M ga
  almashtirdik") o'zgartiradi; mahsulot qatorlari va summa tahrirlanmaydi. Katta o'zgarish kerak bo'lsa — bekor
  qilib, yangisini panel orqali emas, mijoz qayta beradi. Keyingi versiyada tahrirlash qo'shiladi.
- **Ruscha:** `products` va `categories` ga hozirdan bo'sh `name_ru`, `description_ru` ustunlari qo'shiladi
  (keyin migratsiya va qayta kiritish kerak bo'lmasin); panelda ular 1-versiyada ko'rsatilmaydi.

## 12. Quruvchiga qoldirilganlar

- Aniq shriftlar, ranglar kodi, animatsiya tafsilotlari — yuqoridagi yo'nalish doirasida.
- Viloyatlar ro'yxati, razmer jadvali matni (namuna; Barno keyin tuzatadi).
- Seed: 10–12 ta namuna abaya (nomlar, narxlar 350 000–900 000 so'm, namuna rasmlar).
- SEO: sahifa sarlavhalari, Open Graph rasmi (Instagram/Telegram'da havola chiroyli ko'rinsin), sitemap.
- Domen va ishga tushirish (deploy) — akkauntlar tayyor bo'lgach, Samandar bilan birga.

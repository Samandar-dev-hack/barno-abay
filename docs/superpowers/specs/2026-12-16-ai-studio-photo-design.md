# AI studiya rasmi (2026-12-16)

## Nima uchun

Barno abayani telefonda suratga oladi: rasm qiyshiq, abaya to'liq ko'rinmaydi, orqada xona. Saytda bunday rasm
xunuk turadi. Samandar xohlaydi: admin modelni tanlaydi, rasmni qo'yadi, rasm o'sha modeldek (ilgichga osilgan,
to'liq bo'yi, och fon) chiroyli bo'lib chiqadi.

## Yondashuvlar

- **A. Tekislash + fonni olib tashlash (brauzerda).** Bepul, abaya haqiqiyligicha qoladi. Lekin rasmda yo'q qismni
  (kesilgan yelka, yoqa) tiklay olmaydi — Samandar ko'rsatgan qora abaya rasmi uchun ishlamaydi.
- **B. AI qayta chizadi (tanlandi).** Gemini rasm modeli telefondagi rasmdan mato, rang, bezaklarni oladi va namuna
  abayadek ilgichdagi toza rasm chizadi. Har rasm ~0,05 $. Xavfi: AI bezakni o'zgartirishi mumkin — shuning uchun
  admin natijani ko'rib tasdiqlaydi va asl rasm ham saqlanadi.
- **C. Manekenga kiydirish.** So'ralmagan.

## Qanday ishlaydi

- Rang ichidagi har rasm ostida **"AI"** tugmasi. Bosilsa panel ochiladi: **Model** (namuna) — saytdagi abayalarning
  asosiy rasmlari ro'yxati; tanlash ixtiyoriy.
- **"Chiroyli qilish"** → server Gemini'ga ikki rasm yuboradi (Barnoning rasmi + namuna) → asl va AI rasm yonma-yon.
- **"Qabul qilish"** → AI rasm shu rangning birinchi (asosiy) rasmi bo'ladi, asl rasm undan keyin qoladi.
  Birinchi rangda bo'lsa rels rasmi ham AI rasmdan qayta yasaladi (fon olinadi, ilgich AI rasmning o'zidagi).
- **"Qayta urinish"**, **"Yopish"**. Rad etilgan natija hech qayerga yuklanmaydi.
- Namuna faqat ko'rinish uchun: ilgich, old tomondan, kadr, fon, yorug'lik. Bichim va bezaklar Barnoning rasmidan.

## Cheklovlar

- Kalit `GEMINI_API_KEY` faqat serverda; bo'lmasa tugma "AI sozlanmagan" xatosini ko'rsatadi.
- Model `GEMINI_IMAGE_MODEL` (standart `gemini-nano-banana-3`), Interactions API, 3:4, 2K, JPEG.
- Faqat admin chaqira oladi.

export const SEED_PALETTE = [
  { name: "Qora", hex: "#1C1A19" },
  { name: "Bej", hex: "#D9C7AE" },
  { name: "To'q yashil", hex: "#2F4A3A" },
  { name: "Kulrang", hex: "#8E8A86" },
  { name: "Shokolad", hex: "#5A3E2E" },
  { name: "Oq sut", hex: "#F1ECE3" },
  { name: "Bordo", hex: "#5E1F2B" },
] as const;

export type PaletteName = (typeof SEED_PALETTE)[number]["name"];

export const SEED_CATEGORIES = [
  { name: "Kundalik", sort: 1 },
  { name: "Dubay", sort: 2 },
  { name: "Bayramona", sort: 3 },
  { name: "Skidka", sort: 4 },
];

const REGION_NAMES = [
  "Toshkent shahri",
  "Toshkent viloyati",
  "Andijon",
  "Buxoro",
  "Farg'ona",
  "Jizzax",
  "Xorazm",
  "Namangan",
  "Navoiy",
  "Qashqadaryo",
  "Qoraqalpog'iston Respublikasi",
  "Samarqand",
  "Sirdaryo",
  "Surxondaryo",
];

export const SEED_REGIONS = REGION_NAMES.map((name, i) => ({
  id: `r${i + 1}`,
  name,
  deliveryFee: i === 0 ? 0 : i === 1 ? 25000 : 35000,
  sort: i + 1,
}));

const LETTER = ["S", "M", "L", "XL"];
const NUMBER = ["52", "54", "56", "58"];

export type SeedProduct = {
  name: string;
  category: string;
  price: number;
  oldPrice?: number;
  colors: PaletteName[];
  sizes: string[];
  onRail: boolean;
  description: string;
  soldOut?: [number, string][];
};

export const SEED_PRODUCTS: SeedProduct[] = [
  {
    name: "Qora Dubay abaya",
    category: "Dubay",
    price: 450000,
    colors: ["Qora", "Bej"],
    sizes: LETTER,
    onRail: true,
    description:
      "Dubaydan keltirilgan yengil krep mato. Erkin bichim, keng yenglar, ichki tugmalar. Har kuni va bayramda kiysa bo'ladi.",
    soldOut: [[0, "S"]],
  },
  {
    name: "Krep kimono abaya",
    category: "Kundalik",
    price: 380000,
    colors: ["To'q yashil", "Qora"],
    sizes: LETTER,
    onRail: true,
    description: "Kimono bichimidagi ochiq abaya. Ustidan belbog' bilan bog'lanadi, mato g'ijimlanmaydi.",
  },
  {
    name: "Shokolad ipak abaya",
    category: "Bayramona",
    price: 690000,
    colors: ["Shokolad"],
    sizes: LETTER,
    onRail: true,
    description: "Ipak aralash mato, yengil yaltiroq. To'y va bayramlar uchun.",
  },
  {
    name: "Oq sut yozgi abaya",
    category: "Kundalik",
    price: 350000,
    colors: ["Oq sut", "Kulrang"],
    sizes: LETTER,
    onRail: true,
    description: "Yozgi yupqa mato, havo o'tkazadi. Issiq kunlar uchun.",
    soldOut: [[1, "XL"]],
  },
  {
    name: "Bordo bayramona abaya",
    category: "Bayramona",
    price: 820000,
    colors: ["Bordo", "Qora"],
    sizes: LETTER,
    onRail: true,
    description: "Yenglari va etagida nafis tikuv naqshi. Bayram kechalari uchun.",
  },
  {
    name: "Kulrang klassik abaya",
    category: "Kundalik",
    price: 420000,
    colors: ["Kulrang"],
    sizes: NUMBER,
    onRail: true,
    description: "Klassik to'g'ri bichim, har qanday ro'mol bilan mos tushadi.",
  },
  {
    name: "Dubay zarhal abaya",
    category: "Dubay",
    price: 900000,
    colors: ["Qora"],
    sizes: LETTER,
    onRail: true,
    description: "Yeng uchlarida oltinrang zarhal tasma. Dubay ustalari tikkan.",
    soldOut: [[0, "XL"]],
  },
  {
    name: "Bej kardigan abaya",
    category: "Skidka",
    price: 390000,
    oldPrice: 520000,
    colors: ["Bej"],
    sizes: LETTER,
    onRail: true,
    description: "Kardigan uslubidagi yumshoq abaya. Kuz va bahor uchun.",
  },
  {
    name: "To'q yashil zamonaviy abaya",
    category: "Dubay",
    price: 560000,
    colors: ["To'q yashil"],
    sizes: NUMBER,
    onRail: true,
    description: "Zamonaviy keng bichim, yon cho'ntaklari bor.",
  },
  {
    name: "Qora oddiy abaya",
    category: "Skidka",
    price: 350000,
    oldPrice: 450000,
    colors: ["Qora", "Kulrang"],
    sizes: LETTER,
    onRail: true,
    description: "Har kunlik oddiy va qulay abaya.",
    soldOut: [
      [1, "S"],
      [1, "M"],
      [1, "L"],
      [1, "XL"],
    ],
  },
  {
    name: "Shokolad belbog'li abaya",
    category: "Skidka",
    price: 480000,
    oldPrice: 600000,
    colors: ["Shokolad", "Bej"],
    sizes: LETTER,
    onRail: false,
    description: "Belbog'li, belni chiroyli ko'rsatadigan bichim.",
  },
  {
    name: "Oq sut Dubay abaya",
    category: "Dubay",
    price: 750000,
    colors: ["Oq sut"],
    sizes: NUMBER,
    onRail: false,
    description: "Oq sut rangli nafis Dubay abayasi, marvarid tugmalar bilan.",
  },
];

function mix(hex: string, target: number, amount: number): string {
  const n = parseInt(hex.slice(1), 16);
  const ch = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((c) => Math.round(c + (target - c) * amount));
  return `#${ch.map((c) => c.toString(16).padStart(2, "0")).join("")}`;
}

export function abayaSvg(hex: string): string {
  const light = mix(hex, 255, 0.18);
  const dark = mix(hex, 0, 0.28);
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 1000">
<defs>
<linearGradient id="g" x1="0" x2="1" y1="0" y2="0">
<stop offset="0" stop-color="${dark}"/><stop offset="0.35" stop-color="${hex}"/><stop offset="0.55" stop-color="${light}"/><stop offset="1" stop-color="${dark}"/>
</linearGradient>
<linearGradient id="s" x1="0" x2="0" y1="0" y2="1">
<stop offset="0" stop-color="${hex}"/><stop offset="1" stop-color="${dark}"/>
</linearGradient>
</defs>
<path d="M300 24c-14 0-24 10-24 22" fill="none" stroke="#9a9086" stroke-width="6" stroke-linecap="round"/>
<path d="M276 46c0 14 24 16 24 32" fill="none" stroke="#9a9086" stroke-width="6" stroke-linecap="round"/>
<path d="M168 150 Q118 160 104 214 L40 520 Q34 552 66 556 L112 560 L150 330 Z" fill="url(#s)"/>
<path d="M432 150 Q482 160 496 214 L560 520 Q566 552 534 556 L488 560 L450 330 Z" fill="url(#s)"/>
<path d="M246 112 Q300 140 354 112 L432 150 Q456 160 462 214 L520 960 Q300 992 80 960 L138 214 Q144 160 168 150 Z" fill="url(#g)"/>
<path d="M246 112 Q300 150 354 112 Q300 128 246 112 Z" fill="${dark}"/>
<path d="M300 150 L300 968" stroke="${dark}" stroke-opacity="0.35" stroke-width="3"/>
<path d="M210 260 Q196 600 170 950" fill="none" stroke="${dark}" stroke-opacity="0.25" stroke-width="4"/>
<path d="M390 260 Q404 600 430 950" fill="none" stroke="${dark}" stroke-opacity="0.25" stroke-width="4"/>
<path d="M226 92 L300 78 L374 92" fill="none" stroke="#9a9086" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>
</svg>`;
}

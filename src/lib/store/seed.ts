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
  photos: string[];
  sizes: string[];
  onRail: boolean;
  description: string;
  soldOut?: [number, string][];
};

export const SEED_PRODUCTS: SeedProduct[] = [
  {
    name: "Qora Dubay abaya",
    photos: ["qora", "bej"],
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
    photos: ["yashil", "qora-oddiy"],
    category: "Kundalik",
    price: 380000,
    colors: ["To'q yashil", "Qora"],
    sizes: LETTER,
    onRail: true,
    description: "Kimono bichimidagi ochiq abaya. Ustidan belbog' bilan bog'lanadi, mato g'ijimlanmaydi.",
  },
  {
    name: "Shokolad ipak abaya",
    photos: ["shokolad"],
    category: "Bayramona",
    price: 690000,
    colors: ["Shokolad"],
    sizes: LETTER,
    onRail: true,
    description: "Ipak aralash mato, yengil yaltiroq. To'y va bayramlar uchun.",
  },
  {
    name: "Oq sut yozgi abaya",
    photos: ["oq-sut", "kulrang"],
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
    photos: ["bordo", "qora-zarhal"],
    category: "Bayramona",
    price: 820000,
    colors: ["Bordo", "Qora"],
    sizes: LETTER,
    onRail: true,
    description: "Yenglari va etagida nafis tikuv naqshi. Bayram kechalari uchun.",
  },
  {
    name: "Kulrang klassik abaya",
    photos: ["kulrang"],
    category: "Kundalik",
    price: 420000,
    colors: ["Kulrang"],
    sizes: NUMBER,
    onRail: true,
    description: "Klassik to'g'ri bichim, har qanday ro'mol bilan mos tushadi.",
  },
  {
    name: "Dubay zarhal abaya",
    photos: ["qora-zarhal"],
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
    photos: ["bej"],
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
    photos: ["zumrad"],
    category: "Dubay",
    price: 560000,
    colors: ["To'q yashil"],
    sizes: NUMBER,
    onRail: true,
    description: "Zamonaviy keng bichim, yon cho'ntaklari bor.",
  },
  {
    name: "Qora oddiy abaya",
    photos: ["qora-oddiy", "kulrang"],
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
    photos: ["shokolad", "bej"],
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
    photos: ["oq-sut"],
    category: "Dubay",
    price: 750000,
    colors: ["Oq sut"],
    sizes: NUMBER,
    onRail: false,
    description: "Oq sut rangli nafis Dubay abayasi, marvarid tugmalar bilan.",
  },
];

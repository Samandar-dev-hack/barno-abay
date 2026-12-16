export type ImageRef = { url: string; thumbUrl: string };

export type ProductColor = { id: string; name: string; hex: string; images: ImageRef[] };

export type StockCell = { colorId: string; size: string; inStock: boolean };

export type Product = {
  id: string;
  slug: string;
  name: string;
  description: string;
  nameRu: string | null;
  descriptionRu: string | null;
  price: number;
  oldPrice: number | null;
  categoryId: string | null;
  sizes: string[];
  colors: ProductColor[];
  stock: StockCell[];
  onRail: boolean;
  railImage: string | null;
  isVisible: boolean;
  sort: number;
  createdAt: string;
};

export type ProductColorInput = Omit<ProductColor, "id"> & { id?: string };

export type ProductInput = Omit<Product, "id" | "slug" | "createdAt" | "colors"> & {
  colors: ProductColorInput[];
};

export type Category = { id: string; name: string; slug: string; sort: number };

export type Region = { id: string; name: string; deliveryFee: number; sort: number };

export type OrderStatus = "new" | "confirmed" | "shipped" | "done" | "cancelled";

export const ORDER_STATUSES: OrderStatus[] = ["new", "confirmed", "shipped", "done", "cancelled"];

export const ORDER_STATUS_LABELS: Record<OrderStatus, string> = {
  new: "Yangi",
  confirmed: "Tasdiqlandi",
  shipped: "Yuborildi",
  done: "Yakunlandi",
  cancelled: "Bekor qilindi",
};

export type CartLine = { productId: string; colorId: string; size: string; qty: number; seenPrice?: number };

export type OrderItem = {
  productId: string | null;
  colorId: string | null;
  name: string;
  colorName: string;
  size: string;
  price: number;
  qty: number;
  thumbUrl: string | null;
};

export type Order = {
  id: string;
  number: string;
  orderKey: string;
  customerName: string;
  phone: string;
  regionName: string;
  deliveryFee: number;
  itemsTotal: number;
  total: number;
  address: string;
  note: string;
  adminNote: string;
  status: OrderStatus;
  createdAt: string;
  items: OrderItem[];
};

export type OrderDraft = Omit<Order, "id" | "number" | "createdAt" | "status" | "adminNote">;

export type Admin = { id: string; email: string; passwordHash: string };

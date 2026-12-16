import type { Admin, Category, Order, OrderDraft, OrderStatus, Product, ProductInput, Region } from "@/lib/domain/types";

export type ListProductsOptions = { includeHidden?: boolean; categorySlug?: string; onRail?: boolean };

export type UploadFile = { name: string; type: string; bytes: Uint8Array };

export interface ShopStore {
  listCategories(): Promise<Category[]>;
  saveCategory(c: { id?: string; name: string; sort: number }): Promise<Category>;
  deleteCategory(id: string): Promise<void>;
  listRegions(): Promise<Region[]>;
  saveRegions(regions: Region[]): Promise<void>;
  listProducts(o?: ListProductsOptions): Promise<Product[]>;
  getProduct(id: string): Promise<Product | null>;
  getProductBySlug(slug: string, o?: { includeHidden?: boolean }): Promise<Product | null>;
  saveProduct(input: ProductInput, id?: string): Promise<Product>;
  deleteProduct(id: string): Promise<void>;
  uploadImage(file: UploadFile): Promise<string>;
  createOrder(draft: OrderDraft): Promise<Order>;
  findOrderByKey(orderKey: string): Promise<Order | null>;
  countOrdersByPhoneSince(phone: string, sinceIso: string): Promise<number>;
  listOrders(o?: { status?: OrderStatus }): Promise<Order[]>;
  getOrder(id: string): Promise<Order | null>;
  getOrderByNumber(number: string): Promise<Order | null>;
  updateOrder(id: string, patch: { status?: OrderStatus; adminNote?: string }): Promise<Order>;
  getAdminByEmail(email: string): Promise<Admin | null>;
  createAdmin(email: string, passwordHash: string): Promise<Admin>;
}

export class OrderKeyTakenError extends Error {
  constructor(public orderKey: string) {
    super(`orderKey already used: ${orderKey}`);
    this.name = "OrderKeyTakenError";
  }
}

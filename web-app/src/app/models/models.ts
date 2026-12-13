export interface User {
  _id: string;
  name: string;
  email: string;
  isAdmin: boolean;
}

export interface Category {
  _id: string;
  name: string;
}

export interface Brand {
  _id: string;
  name: string;
}

export interface Product {
  _id: string;
  name: string;
  shortDescription: string;
  description: string;
  price: number;
  discount: number;
  images: string[];
  isFeatured: boolean;
  newProduct: boolean;
  categoryId: string;
  brandId: string;
  createdAt?: string;
}

export interface CartItem {
  product: Product;
  quantity: number;
  lineTotal: number;
}

export interface Cart {
  items: CartItem[];
  totalAmount: number;
}

export interface PagedProducts {
  items: Product[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

export interface Address {
  address1: string;
  address2?: string;
  city: string;
  pinCode: string;
}

export interface OrderItem {
  productId: string;
  name: string;
  price: number;
  image: string;
  quantity: number;
}

export const ORDER_STATUSES = ['In Progress', 'Dispatched', 'Shipped', 'Delivered'] as const;
export type OrderStatus = (typeof ORDER_STATUSES)[number];

export interface Order {
  _id: string;
  userId?: string | { _id: string; name: string; email: string };
  items: OrderItem[];
  address: Address;
  paymentType: 'cash';
  status: OrderStatus;
  totalAmount: number;
  date: string;
}

export interface AuthResult {
  token: string;
  user: User;
}

export interface ProductQuery {
  search?: string;
  categoryId?: string;
  brandId?: string;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
  page?: number;
  pageSize?: number;
}

export function sellingPrice(product: Pick<Product, 'price' | 'discount'>): number {
  const discount = product.discount ?? 0;
  return Math.round(product.price - (product.price * discount) / 100);
}

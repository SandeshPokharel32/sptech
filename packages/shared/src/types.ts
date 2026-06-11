import type { OrderStatus, PaymentStatus } from './constants';

export interface AuthUser {
  id: string;
  email: string;
  name: string;
  role: 'CUSTOMER' | 'ADMIN';
}

export interface AuthResponse {
  user: AuthUser;
  accessToken: string;
}

export interface CategoryDto {
  id: string;
  name: string;
  slug: string;
  productCount: number;
}

export interface BrandDto {
  id: string;
  name: string;
  slug: string;
  productCount: number;
  tagline: string | null;
}

export interface BrandDetailDto {
  id: string;
  name: string;
  slug: string;
  tagline: string | null;
  description: string | null;
  productCount: number;
  priceMin: number;
  priceMax: number;
  categories: FacetCount[];
  featured: ProductSummary[];
}

export interface ProductSummary {
  id: string;
  name: string;
  slug: string;
  price: number;
  compareAt: number | null;
  images: string[];
  rating: number;
  stock: number;
  featured: boolean;
  category: { name: string; slug: string };
  brand: { name: string; slug: string };
}

export interface ProductDetail extends ProductSummary {
  description: string;
  specs: Record<string, string>;
  related: ProductSummary[];
}

export interface FacetCount {
  slug: string;
  name: string;
  count: number;
}

export interface SpecFacetValue {
  value: string;
  count: number;
}

export interface ProductFacets {
  categories: FacetCount[];
  brands: FacetCount[];
  price: { min: number; max: number };
  /** Per spec-key value counts (Type, Processor, RAM, ...). */
  specs: Record<string, SpecFacetValue[]>;
}

export interface CartItemDto {
  productId: string;
  quantity: number;
  product: ProductSummary;
}

export interface CartDto {
  items: CartItemDto[];
  subtotal: number;
  count: number;
}

export interface OrderSummaryDto {
  id: string;
  orderNumber: string;
  status: OrderStatus;
  total: number;
  createdAt: string;
  paymentStatus: PaymentStatus | null;
}

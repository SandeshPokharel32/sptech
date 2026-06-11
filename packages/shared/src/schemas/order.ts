import { z } from 'zod';
import type { OrderStatus, PaymentStatus } from '../constants';

export const checkoutSchema = z.object({
  shippingName: z.string().min(2, 'Name must be at least 2 characters').max(80),
  shippingPhone: z
    .string()
    .regex(/^9\d{9}$/, 'Enter a valid 10-digit Nepali mobile number (98XXXXXXXX)'),
  shippingAddress: z.string().min(5, 'Address must be at least 5 characters').max(200),
  shippingCity: z.string().min(2, 'City is required').max(80),
});
export type CheckoutInput = z.infer<typeof checkoutSchema>;

export const initiatePaymentSchema = z.object({
  orderId: z.string().min(1),
});
export type InitiatePaymentInput = z.infer<typeof initiatePaymentSchema>;

export interface OrderItemDto {
  productId: string;
  name: string;
  price: number;
  quantity: number;
  slug: string | null;
  image: string | null;
}

export interface OrderDetailDto {
  id: string;
  orderNumber: string;
  status: OrderStatus;
  subtotal: number;
  deliveryCharge: number;
  total: number;
  createdAt: string;
  shippingName: string;
  shippingPhone: string;
  shippingAddress: string;
  shippingCity: string;
  items: OrderItemDto[];
  payment: { status: PaymentStatus; transactionCode: string | null } | null;
}

/** Signed form returned by the API; the browser auto-submits it to eSewa. */
export interface EsewaFormPayload {
  actionUrl: string;
  fields: Record<string, string>;
}

/** Free delivery above this subtotal (NPR); flat charge below it. */
export const FREE_DELIVERY_THRESHOLD = 10_000;
export const DELIVERY_CHARGE = 100;

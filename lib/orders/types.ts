import type { CheckoutCustomer, ShippingAddress } from "../checkout-customer";
import type { ValidatedCheckoutLine } from "../checkout-validation";

export type OrderStatus = "pending" | "paid" | "cancelled" | "fulfilled";
export type PaymentStatus = "pending" | "paid" | "failed" | "refunded";
export type FulfillmentStatus = "unfulfilled" | "processing" | "shipped" | "delivered";
export type InquiryStatus = "new" | "reviewed" | "closed";

export interface OrderRecord {
  id: string;
  orderRef: string;
  stripeCheckoutSessionId?: string;
  stripePaymentIntentId?: string;
  status: OrderStatus;
  paymentStatus: PaymentStatus;
  fulfillmentStatus: FulfillmentStatus;
  customerEmail: string;
  customerFirstName: string;
  customerLastName: string;
  customerPhone?: string;
  shippingAddress: ShippingAddress;
  subtotalCents: number;
  currency: string;
  createdAt: string;
  updatedAt: string;
}

export interface OrderItemRecord {
  id: string;
  orderId: string;
  productId: string;
  productName: string;
  productStrength: string;
  quantity: number;
  unitAmountCents: number;
  lineTotalCents: number;
  mode: "purchase";
}

export interface InquiryRecord {
  id: string;
  inquiryRef: string;
  productId: string;
  productName: string;
  productStrength: string;
  quantity: number;
  status: InquiryStatus;
  customerEmail: string;
  customerFirstName: string;
  customerLastName: string;
  customerPhone?: string;
  createdAt: string;
}

export interface CreateOrderInput {
  orderRef: string;
  customer: CheckoutCustomer;
  lines: ValidatedCheckoutLine[];
  subtotalCents: number;
  currency?: string;
  stripeCheckoutSessionId?: string;
  stripePaymentIntentId?: string;
  status?: OrderStatus;
  paymentStatus?: PaymentStatus;
}

export interface CreateInquiryInput {
  inquiryRef: string;
  customer: CheckoutCustomer;
  lines: ValidatedCheckoutLine[];
}

export function generateOrderRef(): string {
  const stamp = Date.now().toString(36).toUpperCase();
  const random = Math.random().toString(36).slice(2, 6).toUpperCase();
  return `AVW-${stamp}-${random}`;
}

export function generateInquiryRef(): string {
  const stamp = Date.now().toString(36).toUpperCase();
  const random = Math.random().toString(36).slice(2, 6).toUpperCase();
  return `INQ-${stamp}-${random}`;
}

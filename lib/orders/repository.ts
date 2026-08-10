import { getSupabaseAdmin } from "../supabase/server";
import { isSupabaseConfigured } from "../supabase/config";
import type { ShippingAddress } from "../checkout-customer";
import type {
  CreateInquiryInput,
  CreateOrderInput,
  InquiryRecord,
  OrderRecord,
} from "./types";
import { generateInquiryRef } from "./types";

export function isDatabaseConfigured(): boolean {
  return isSupabaseConfigured();
}

type OrderRow = {
  id: string;
  order_ref: string;
  stripe_checkout_session_id: string | null;
  stripe_payment_intent_id: string | null;
  status: OrderRecord["status"];
  payment_status: OrderRecord["paymentStatus"];
  fulfillment_status: OrderRecord["fulfillmentStatus"];
  customer_email: string;
  customer_first_name: string;
  customer_last_name: string;
  customer_phone: string | null;
  shipping_address: ShippingAddress;
  subtotal_cents: number;
  currency: string;
  created_at: string;
  updated_at: string;
};

function mapOrder(row: OrderRow): OrderRecord {
  return {
    id: row.id,
    orderRef: row.order_ref,
    stripeCheckoutSessionId: row.stripe_checkout_session_id ?? undefined,
    stripePaymentIntentId: row.stripe_payment_intent_id ?? undefined,
    status: row.status,
    paymentStatus: row.payment_status,
    fulfillmentStatus: row.fulfillment_status,
    customerEmail: row.customer_email,
    customerFirstName: row.customer_first_name,
    customerLastName: row.customer_last_name,
    customerPhone: row.customer_phone ?? undefined,
    shippingAddress: row.shipping_address,
    subtotalCents: row.subtotal_cents,
    currency: row.currency,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

type InquiryRow = {
  id: string;
  inquiry_ref: string;
  product_id: string;
  product_name: string;
  product_strength: string;
  quantity: number;
  status: InquiryRecord["status"];
  customer_email: string;
  customer_first_name: string;
  customer_last_name: string;
  customer_phone: string | null;
  created_at: string;
};

function mapInquiry(row: InquiryRow): InquiryRecord {
  return {
    id: row.id,
    inquiryRef: row.inquiry_ref,
    productId: row.product_id,
    productName: row.product_name,
    productStrength: row.product_strength,
    quantity: row.quantity,
    status: row.status,
    customerEmail: row.customer_email,
    customerFirstName: row.customer_first_name,
    customerLastName: row.customer_last_name,
    customerPhone: row.customer_phone ?? undefined,
    createdAt: row.created_at,
  };
}

export async function findOrderByStripeSessionId(
  stripeCheckoutSessionId: string,
): Promise<OrderRecord | null> {
  const supabase = getSupabaseAdmin();
  const { data, error } = await supabase
    .from("orders")
    .select("*")
    .eq("stripe_checkout_session_id", stripeCheckoutSessionId)
    .maybeSingle();

  if (error) {
    throw error;
  }

  return data ? mapOrder(data as OrderRow) : null;
}

export async function findOrderByRef(orderRef: string): Promise<OrderRecord | null> {
  const supabase = getSupabaseAdmin();
  const { data, error } = await supabase
    .from("orders")
    .select("*")
    .eq("order_ref", orderRef)
    .maybeSingle();

  if (error) {
    throw error;
  }

  return data ? mapOrder(data as OrderRow) : null;
}

export async function createPendingOrder(
  input: CreateOrderInput,
): Promise<OrderRecord> {
  const supabase = getSupabaseAdmin();
  const status = input.status ?? "pending";
  const paymentStatus = input.paymentStatus ?? "pending";

  const { data: order, error: orderError } = await supabase
    .from("orders")
    .insert({
      order_ref: input.orderRef,
      stripe_checkout_session_id: input.stripeCheckoutSessionId ?? null,
      stripe_payment_intent_id: input.stripePaymentIntentId ?? null,
      status,
      payment_status: paymentStatus,
      fulfillment_status: "unfulfilled",
      customer_email: input.customer.email,
      customer_first_name: input.customer.firstName,
      customer_last_name: input.customer.lastName,
      customer_phone: input.customer.phone ?? null,
      shipping_address: input.customer.shippingAddress,
      subtotal_cents: input.subtotalCents,
      currency: input.currency ?? "usd",
    })
    .select("*")
    .single();

  if (orderError || !order) {
    throw orderError ?? new Error("Failed to create order.");
  }

  const orderItems = input.lines.map((line) => ({
    order_id: order.id,
    product_id: line.productId,
    product_name: line.name,
    product_strength: line.strength,
    quantity: line.quantity,
    unit_amount_cents: line.unitAmountCents,
    line_total_cents: line.lineTotalCents,
    mode: "purchase",
  }));

  const { error: itemsError } = await supabase.from("order_items").insert(orderItems);

  if (itemsError) {
    throw itemsError;
  }

  return mapOrder(order as OrderRow);
}

export async function markOrderPaidFromStripeSession(
  stripeCheckoutSessionId: string,
  stripePaymentIntentId: string | null,
): Promise<OrderRecord | null> {
  const supabase = getSupabaseAdmin();

  const { data, error } = await supabase
    .from("orders")
    .update({
      status: "paid",
      payment_status: "paid",
      stripe_payment_intent_id: stripePaymentIntentId,
      updated_at: new Date().toISOString(),
    })
    .eq("stripe_checkout_session_id", stripeCheckoutSessionId)
    .neq("payment_status", "paid")
    .select("*")
    .maybeSingle();

  if (error) {
    throw error;
  }

  return data ? mapOrder(data as OrderRow) : null;
}

export async function createInquiries(
  input: CreateInquiryInput,
): Promise<InquiryRecord[]> {
  const supabase = getSupabaseAdmin();
  const rows = input.lines.map((line) => ({
    inquiry_ref: generateInquiryRef(),
    product_id: line.productId,
    product_name: line.name,
    product_strength: line.strength,
    quantity: line.quantity,
    status: "new",
    customer_email: input.customer.email,
    customer_first_name: input.customer.firstName,
    customer_last_name: input.customer.lastName,
    customer_phone: input.customer.phone ?? null,
  }));

  const { data, error } = await supabase.from("inquiries").insert(rows).select("*");

  if (error || !data) {
    throw error ?? new Error("Failed to create inquiries.");
  }

  return (data as InquiryRow[]).map(mapInquiry);
}

export async function createPaidOrderFromWebhook(
  input: CreateOrderInput,
): Promise<OrderRecord> {
  return createPendingOrder({
    ...input,
    status: "paid",
    paymentStatus: "paid",
  });
}

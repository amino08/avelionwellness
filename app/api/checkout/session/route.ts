import { NextResponse } from "next/server";
import {
  findOrderByRef,
  findOrderByStripeSessionId,
  isDatabaseConfigured,
} from "@/lib/orders/repository";

/**
 * Read-only order status for the success page.
 * Stripe session verification will be added when Stripe is implemented.
 */
export async function GET(request: Request) {
  const url = new URL(request.url);
  const sessionId = url.searchParams.get("session_id");
  const orderRef = url.searchParams.get("order_ref");

  if (!sessionId && !orderRef) {
    return NextResponse.json(
      { error: "session_id or order_ref is required." },
      { status: 400 },
    );
  }

  if (!isDatabaseConfigured()) {
    return NextResponse.json(
      {
        error: "Order lookup requires Supabase configuration.",
        paymentStatus: "unknown",
      },
      { status: 503 },
    );
  }

  try {
    const order = sessionId
      ? await findOrderByStripeSessionId(sessionId)
      : orderRef
        ? await findOrderByRef(orderRef)
        : null;

    if (!order) {
      return NextResponse.json(
        { error: "Order not found.", paymentStatus: "unknown" },
        { status: 404 },
      );
    }

    return NextResponse.json({
      source: "supabase",
      orderRef: order.orderRef,
      paymentStatus: order.paymentStatus,
      status: order.status,
      customerEmail: order.customerEmail,
      emailSent: false,
    });
  } catch (error) {
    console.error("Failed to load order:", error);
    return NextResponse.json(
      { error: "Unable to load order status." },
      { status: 500 },
    );
  }
}

import { NextResponse } from "next/server";
import { isStripeConfigured } from "@/lib/stripe";

export const runtime = "nodejs";

/**
 * Stripe webhook handler — ARCHITECTURE STUB (not implemented).
 *
 * When Stripe is enabled:
 * 1. Verify signature with STRIPE_WEBHOOK_SECRET
 * 2. Handle checkout.session.completed
 * 3. Mark orders paid in Supabase (idempotent via stripe_checkout_session_id)
 * 4. Do NOT trust redirect URLs as payment confirmation
 */
export async function POST(request: Request) {
  if (!isStripeConfigured()) {
    return NextResponse.json(
      {
        error: "Stripe webhook is not enabled. Payment integration is not implemented yet.",
        implemented: false,
      },
      { status: 503 },
    );
  }

  // Stripe SDK + signature verification will be added in the payment phase.
  await request.text();

  return NextResponse.json(
    {
      error: "Stripe webhook handler is not implemented yet.",
      implemented: false,
    },
    { status: 501 },
  );
}

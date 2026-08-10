/**
 * Stripe payment integration — NOT IMPLEMENTED YET.
 *
 * Checkout validates catalog server-side and returns a placeholder response
 * for purchase items until Stripe Checkout Sessions are wired in a later phase.
 */

export function isStripeConfigured(): boolean {
  return false;
}

export function getStripeSecretKey(): string | undefined {
  return process.env.STRIPE_SECRET_KEY?.trim() || undefined;
}

export function getStripeWebhookSecret(): string | undefined {
  return process.env.STRIPE_WEBHOOK_SECRET?.trim() || undefined;
}

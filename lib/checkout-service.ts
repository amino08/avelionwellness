import { SITE } from "@/lib/constants";
import { validateCheckoutCustomer } from "@/lib/checkout-customer";
import {
  validateCheckoutItems,
  type RawCheckoutItem,
} from "@/lib/checkout-validation";
import {
  createInquiries,
  isDatabaseConfigured,
} from "@/lib/orders/repository";
import { generateInquiryRef } from "@/lib/orders/types";

export interface CheckoutRequestBody {
  items?: RawCheckoutItem[];
  customer?: unknown;
}

/**
 * Server-side checkout orchestration.
 * - Validates catalog, pricing, and availability from lib/avelion-products.ts
 * - Persists inquiries to Supabase when configured
 * - Purchase payment (Stripe) is not implemented yet — returns a placeholder response
 */
export async function processCheckout(body: CheckoutRequestBody) {
  const items = body.items ?? [];
  const validation = validateCheckoutItems(items);

  if (validation.errors.length > 0) {
    return {
      status: 400 as const,
      body: {
        error: "Checkout validation failed.",
        details: validation.errors,
      },
    };
  }

  const hasPurchase = validation.purchaseLines.length > 0;
  const hasInquiry = validation.inquiryLines.length > 0;

  const customerResult = validateCheckoutCustomer(body.customer, {
    requireShipping: hasPurchase,
  });

  if (customerResult.errors.length > 0) {
    return {
      status: 400 as const,
      body: {
        error: "Customer information is invalid.",
        details: customerResult.errors,
      },
    };
  }

  const customer = customerResult.customer!;
  const successUrl = `${SITE.url}/checkout/success`;
  const cancelUrl = `${SITE.url}/checkout/cancel`;
  const inquiryRefs: string[] = [];

  if (hasInquiry) {
    if (!isDatabaseConfigured()) {
      return {
        status: 503 as const,
        body: {
          error:
            "Inquiry submission requires Supabase. Configure NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY.",
        },
      };
    }

    try {
      const inquiries = await createInquiries({
        inquiryRef: generateInquiryRef(),
        customer,
        lines: validation.inquiryLines,
      });
      inquiryRefs.push(...inquiries.map((row) => row.inquiryRef));
    } catch (error) {
      console.error("Failed to persist inquiries:", error);
      return {
        status: 503 as const,
        body: {
          error: "Inquiry storage is not available. Check Supabase configuration and schema.",
        },
      };
    }
  }

  if (!hasPurchase) {
    const inquiryQuery =
      inquiryRefs.length > 0
        ? `?inquiry=1&refs=${encodeURIComponent(inquiryRefs.join(","))}`
        : "?inquiry=1";

    return {
      status: 200 as const,
      body: {
        mode: "inquiry" as const,
        message: "Inquiry submitted.",
        successUrl: `${SITE.url}/checkout/success${inquiryQuery}`,
        inquiryRefs,
      },
    };
  }

  // Stripe Checkout Sessions — planned for next commerce phase.
  return {
    status: 503 as const,
    body: {
      mode: "placeholder" as const,
      requiresStripe: true,
      message:
        "Payment checkout is not enabled yet. Server-validated pricing is ready; Stripe integration is the next step.",
      successUrl,
      cancelUrl,
      purchaseSubtotalCents: validation.purchaseSubtotalCents,
      inquiryRefs,
    },
  };
}

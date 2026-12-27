"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { reportProgress } from "@/lib/pros-progress";
import { ReminderRequest, finishReminder } from "@/components/ReminderRequest";
import { useMemo, useState } from "react";
import { Eyebrow } from "@/components/ui/Eyebrow";
import { Reveal } from "@/components/motion/Reveal";
import { MotionButtonWrap } from "@/components/motion/MotionButton";
import { SiteNav } from "@/components/wellness/SiteNav";
import { StoreFooter } from "@/components/wellness/StoreFooter";
import { CartModeBadge } from "@/components/checkout/CartModeBadge";
import {
  CheckoutCustomerForm,
  EMPTY_CUSTOMER_VALUES,
  customerFromFormValues,
} from "@/components/checkout/CheckoutCustomerForm";
import { useCart } from "@/contexts/cart-context";
import { formatPrice } from "@/lib/cart";

export default function CheckoutPage() {
  const router = useRouter();
  const {
    getResolvedItems,
    purchaseSubtotal,
    inquiryCount,
    itemCount,
    removeItemsByMode,
    updateQuantity,
    removeItem,
  } = useCart();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [customerValues, setCustomerValues] = useState(EMPTY_CUSTOMER_VALUES);

  const lines = getResolvedItems();
  const purchaseLines = useMemo(
    () => lines.filter((line) => line.item.mode === "purchase"),
    [lines],
  );
  const inquiryLines = useMemo(
    () => lines.filter((line) => line.item.mode === "inquiry"),
    [lines],
  );
  const hasPurchase = purchaseLines.length > 0;
  const hasInquiry = inquiryLines.length > 0;

  const handleCheckout = async () => {
    if (lines.length === 0) return;
    reportProgress(hasPurchase ? "blocked" : "start");

    setIsSubmitting(true);
    setMessage(null);
    setFieldErrors({});

    try {
      const response = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customer: customerFromFormValues(customerValues),
          items: lines.map(({ item }) => ({
            productId: item.productId,
            quantity: item.quantity,
            mode: item.mode,
          })),
        }),
      });

      const data = (await response.json()) as {
        mode?: string;
        message?: string;
        url?: string;
        error?: string;
        requiresStripe?: boolean;
        successUrl?: string;
        details?: Array<{ field?: string; message: string; code?: string; productId?: string }>;
      };

      if (data.details?.length) {
        const errors: Record<string, string> = {};
        for (const detail of data.details) {
          if (detail.field) {
            errors[detail.field] = detail.message;
          } else if (detail.productId) {
            errors[detail.productId] = detail.message;
          } else {
            errors.general = detail.message;
          }
        }
        setFieldErrors(errors);
        setMessage(data.error ?? "Please correct the highlighted fields.");
        return;
      }

      if (data.url) {
        removeItemsByMode("purchase");
        window.location.href = data.url;
        return;
      }

      if (data.requiresStripe) {
        finishReminder("blocked");
        reportProgress("blocked");
        setMessage(
          data.message ??
            "Payment processing is not yet configured. Your order can be reviewed once checkout is enabled.",
        );
        return;
      }

      if (data.mode === "inquiry" && data.successUrl) {
        if (response.ok) { finishReminder("closed"); reportProgress("complete"); }
        removeItemsByMode("inquiry");
        router.push(data.successUrl);
        return;
      }

      if (data.error) {
        if (response.status >= 500) { finishReminder("blocked"); reportProgress("blocked"); }
        setMessage(data.error);
        return;
      }

      setMessage(data.message ?? "Unable to complete checkout.");
    } catch {
      finishReminder("blocked");
      reportProgress("blocked");
      setMessage("Unable to complete checkout. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const submitLabel = hasPurchase
    ? hasInquiry
      ? "Submit Inquiry & Proceed to Payment"
      : "Proceed to Payment"
    : "Submit Inquiry";

  return (
    <div className="flex min-h-full flex-col bg-surface-1">
      <SiteNav variant="store" />

      <main className="flex-1 pt-28 sm:pt-32">
        <div className="mx-auto max-w-5xl px-5 py-12 sm:px-6 sm:py-16">
          <Reveal className="mb-12 space-y-6">
            <div className="flex flex-wrap items-center gap-6 sm:gap-8">
              <div className="checkout-step checkout-step-active">
                <span className="checkout-step-dot" />
                Cart
              </div>
              <div className="hidden h-px w-8 bg-[var(--border-soft)] sm:block" />
              <div className="checkout-step checkout-step-active">
                <span className="checkout-step-dot" />
                Checkout
              </div>
              <div className="hidden h-px w-8 bg-[var(--border-soft)] sm:block" />
              <div className="checkout-step">
                <span className="checkout-step-dot" />
                Confirm
              </div>
            </div>

            <div>
              <h1 className="type-section">Checkout</h1>
              <p className="type-body mt-3">
                Review your order and enter contact details. Purchase items are
                charged at payment; inquiry items are not purchased.
              </p>
            </div>
          </Reveal>

          {itemCount === 0 ? (
            <Reveal>
              <div className="flex flex-col items-center rounded-[var(--radius-xl)] border border-[var(--border-soft)] bg-white px-8 py-20 text-center shadow-[var(--shadow-sm)]">
                <p className="type-body font-medium text-navy">Your cart is empty</p>
                <MotionButtonWrap className="mt-8 inline-flex">
                  <Link href="/wellness-store" className="btn-primary">
                    Browse Products
                  </Link>
                </MotionButtonWrap>
              </div>
            </Reveal>
          ) : (
            <div className="grid gap-8 lg:grid-cols-[1.35fr_0.65fr] lg:gap-10">
              <div className="space-y-8">
                <Reveal>
                  <div className="surface-elevated rounded-[var(--radius-xl)] p-6 sm:p-8">
                    <Eyebrow as="h2">Contact & Shipping</Eyebrow>
                    <CheckoutCustomerForm
                      values={customerValues}
                      onChange={(values) => {
                        reportProgress(hasPurchase ? "blocked" : "start");
                        setCustomerValues(values);
                      }}
                      requireShipping={hasPurchase}
                      fieldErrors={fieldErrors}
                      disabled={isSubmitting}
                    />
                    <ReminderRequest unavailable={hasPurchase} />
                  </div>
                </Reveal>

                {purchaseLines.length > 0 && (
                  <Reveal>
                    <div className="surface-elevated rounded-[var(--radius-xl)] p-6 sm:p-8">
                      <Eyebrow as="h2">Available for Purchase</Eyebrow>
                      <CheckoutLines
                        lines={purchaseLines}
                        updateQuantity={updateQuantity}
                        removeItem={removeItem}
                      />
                    </div>
                  </Reveal>
                )}

                {inquiryLines.length > 0 && (
                  <Reveal delay={0.05}>
                    <div className="surface-elevated rounded-[var(--radius-xl)] p-6 sm:p-8">
                      <Eyebrow as="h2">Coming Soon — Inquiry</Eyebrow>
                      <p className="type-caption mt-3">
                        These items are not charged. Our team will follow up about
                        availability.
                      </p>
                      <CheckoutLines
                        lines={inquiryLines}
                        updateQuantity={updateQuantity}
                        removeItem={removeItem}
                      />
                    </div>
                  </Reveal>
                )}
              </div>

              <Reveal delay={0.1} className="h-fit">
                <aside className="surface-elevated rounded-[var(--radius-xl)] p-6 sm:p-8">
                  <h2 className="type-subheading">Order Summary</h2>
                  <div className="type-body mt-6 space-y-3">
                    {hasPurchase && (
                      <div className="flex items-center justify-between">
                        <span>Purchase total</span>
                        <span className="type-price !text-base">
                          {formatPrice(purchaseSubtotal)}
                        </span>
                      </div>
                    )}
                    {hasInquiry && (
                      <div className="flex items-center justify-between">
                        <span>Inquiry items</span>
                        <span className="type-caption">
                          {inquiryCount} — no charge
                        </span>
                      </div>
                    )}
                  </div>

                  <div className="compliance-panel mt-6">
                    <p className="type-compliance">
                      All Avelion Wellness products are intended for laboratory
                      research use only. Not for human consumption. Not evaluated
                      by the FDA.
                    </p>
                  </div>

                  {message && (
                    <p className="type-body mt-5 rounded-[var(--radius-sm)] border border-[var(--border-soft)] bg-surface-1 px-4 py-3">
                      {message}
                    </p>
                  )}

                  <MotionButtonWrap>
                    <button
                      type="button"
                      onClick={handleCheckout}
                      disabled={isSubmitting}
                      className="btn-primary mt-6 w-full disabled:opacity-60"
                    >
                      {isSubmitting ? "Processing..." : submitLabel}
                    </button>
                  </MotionButtonWrap>

                  <MotionButtonWrap>
                    <Link
                      href="/wellness-store"
                      className="btn-secondary mt-3 flex w-full justify-center"
                    >
                      Back to Store
                    </Link>
                  </MotionButtonWrap>
                </aside>
              </Reveal>
            </div>
          )}
        </div>
      </main>

      <StoreFooter />
    </div>
  );
}

function CheckoutLines({
  lines,
  updateQuantity,
  removeItem,
}: {
  lines: ReturnType<ReturnType<typeof useCart>["getResolvedItems"]>;
  updateQuantity: ReturnType<typeof useCart>["updateQuantity"];
  removeItem: ReturnType<typeof useCart>["removeItem"];
}) {
  return (
    <ul className="mt-6 space-y-6">
      {lines.map(({ item, product, lineTotal }) => (
        <li
          key={`${item.productId}-${item.mode}`}
          className="flex flex-col gap-4 border-b border-[var(--border-soft)] pb-6 last:border-b-0 last:pb-0 sm:flex-row sm:items-center sm:justify-between"
        >
          <div className="min-w-0 space-y-1">
            <p className="type-card-title">{product.name}</p>
            <p className="type-body">{product.strength}</p>
            <CartModeBadge mode={item.mode} />
          </div>
          <div className="flex flex-wrap items-center gap-4">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() =>
                  updateQuantity(item.productId, item.mode, item.quantity - 1)
                }
                className="flex h-9 w-9 items-center justify-center rounded-[var(--radius-sm)] border border-[var(--border-soft)] bg-white transition-colors hover:border-[var(--border-medium)] hover:bg-surface-1"
                aria-label="Decrease quantity"
              >
                −
              </button>
              <span className="type-body min-w-[2rem] text-center font-medium tabular-nums">
                {item.quantity}
              </span>
              <button
                type="button"
                onClick={() =>
                  updateQuantity(item.productId, item.mode, item.quantity + 1)
                }
                className="flex h-9 w-9 items-center justify-center rounded-[var(--radius-sm)] border border-[var(--border-soft)] bg-white transition-colors hover:border-[var(--border-medium)] hover:bg-surface-1"
                aria-label="Increase quantity"
              >
                +
              </button>
            </div>
            {item.mode === "purchase" && (
              <p className="type-price min-w-[4.5rem] text-right !text-base">
                {formatPrice(lineTotal)}
              </p>
            )}
            <button
              type="button"
              onClick={() => removeItem(item.productId, item.mode)}
              className="type-caption font-medium transition-colors hover:text-navy"
            >
              Remove
            </button>
          </div>
        </li>
      ))}
    </ul>
  );
}

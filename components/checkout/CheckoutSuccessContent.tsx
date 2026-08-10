"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

interface SessionStatus {
  orderRef?: string | null;
  paymentStatus?: string;
  status?: string;
  customerEmail?: string | null;
  emailSent?: boolean;
  error?: string;
}

export function CheckoutSuccessContent({
  sessionId,
  inquiryOnly,
  inquiryRefs,
}: {
  sessionId?: string;
  inquiryOnly?: boolean;
  inquiryRefs?: string[];
}) {
  const [status, setStatus] = useState<SessionStatus | null>(null);
  const [loading, setLoading] = useState(Boolean(sessionId));

  useEffect(() => {
    if (!sessionId) return;

    let cancelled = false;

    async function load() {
      try {
        const response = await fetch(
          `/api/checkout/session?session_id=${encodeURIComponent(sessionId!)}`,
        );
        const data = (await response.json()) as SessionStatus;
        if (!cancelled) {
          setStatus(data);
        }
      } catch {
        if (!cancelled) {
          setStatus({ error: "Unable to verify payment status." });
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    load();

    return () => {
      cancelled = true;
    };
  }, [sessionId]);

  if (inquiryOnly) {
    return (
      <>
        <h1 className="type-section">Inquiry Received</h1>
        <p className="type-body mx-auto mt-5 max-w-md">
          Your product inquiry has been received. Our team will follow up at the
          email address you provided.
        </p>
        {inquiryRefs && inquiryRefs.length > 0 && (
          <p className="type-caption mx-auto mt-4 max-w-md">
            Reference: {inquiryRefs.join(", ")}
          </p>
        )}
        <p className="type-caption mx-auto mt-4 max-w-md">
          A confirmation email has not been sent yet. Email delivery will be
          enabled once notification services are configured.
        </p>
      </>
    );
  }

  const isPaid = status?.paymentStatus === "paid";
  const title = loading
    ? "Confirming Payment"
    : isPaid
      ? "Payment Confirmed"
      : "Order Received";

  return (
    <>
      <h1 className="type-section">{title}</h1>
      {loading && (
        <p className="type-body mx-auto mt-5 max-w-md">
          Verifying your payment status…
        </p>
      )}
      {!loading && isPaid && (
        <p className="type-body mx-auto mt-5 max-w-md">
          Your payment has been confirmed. We will prepare your order for
          fulfillment.
        </p>
      )}
      {!loading && !isPaid && !status?.error && (
        <p className="type-body mx-auto mt-5 max-w-md">
          Your checkout session is being processed. Payment confirmation is
          provided only after verified webhook processing — not from this page
          alone.
        </p>
      )}
      {status?.error && (
        <p className="type-body mx-auto mt-5 max-w-md">{status.error}</p>
      )}
      {status?.orderRef && (
        <p className="type-caption mx-auto mt-4 max-w-md">
          Order reference: {status.orderRef}
        </p>
      )}
      {status?.customerEmail && (
        <p className="type-caption mx-auto mt-2 max-w-md">
          Confirmation will be sent to {status.customerEmail} once email
          notifications are enabled.
        </p>
      )}
      {!status?.emailSent && !loading && (
        <p className="type-caption mx-auto mt-4 max-w-md">
          No confirmation email has been sent yet.
        </p>
      )}
      <Link href="/wellness-store" className="btn-primary mt-10 inline-flex">
        Return to Store
      </Link>
    </>
  );
}

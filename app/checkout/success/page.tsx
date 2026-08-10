import { SiteNav } from "@/components/wellness/SiteNav";
import { StoreFooter } from "@/components/wellness/StoreFooter";
import { CheckoutSuccessContent } from "@/components/checkout/CheckoutSuccessContent";
import { createMetadata } from "@/lib/metadata";

export const metadata = createMetadata({
  title: "Order Received",
  description: "Your Avelion Wellness order has been received.",
  path: "/checkout/success",
});

export default async function CheckoutSuccessPage({
  searchParams,
}: {
  searchParams: Promise<{
    session_id?: string;
    inquiry?: string;
    refs?: string;
  }>;
}) {
  const params = await searchParams;
  const inquiryOnly = params.inquiry === "1";
  const inquiryRefs = params.refs?.split(",").filter(Boolean) ?? [];

  return (
    <div className="flex min-h-full flex-col bg-surface-1">
      <SiteNav variant="store" />
      <main className="flex-1 pt-28 sm:pt-32">
        <div className="mx-auto max-w-2xl px-6 py-16 sm:py-24">
          <div className="surface-elevated animate-scale-in rounded-[var(--radius-xl)] px-8 py-16 text-center sm:px-12">
            <div className="mx-auto mb-6 flex h-14 w-14 items-center justify-center rounded-full bg-clinical/10 text-clinical">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
                <path
                  d="M5 12.5L9.5 17L19 7"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </div>
            <CheckoutSuccessContent
              sessionId={params.session_id}
              inquiryOnly={inquiryOnly}
              inquiryRefs={inquiryRefs}
            />
            <p className="type-caption mx-auto mt-5 max-w-md">
              Laboratory research use only. Not for human consumption. Not
              evaluated by the FDA.
            </p>
          </div>
        </div>
      </main>
      <StoreFooter />
    </div>
  );
}

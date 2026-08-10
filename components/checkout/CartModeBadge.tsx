import type { CartItemMode } from "@/lib/cart";

export function CartModeBadge({ mode }: { mode: CartItemMode }) {
  if (mode === "purchase") {
    return (
      <span className="badge-inline mt-2 border-clinical/20 bg-clinical/10 text-clinical">
        Available for Purchase
      </span>
    );
  }

  return (
    <span className="badge-inline mt-2 border-[var(--border-medium)] bg-surface-1 text-[var(--text-muted)]">
      Coming Soon — Inquiry
    </span>
  );
}

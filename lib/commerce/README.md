# Commerce persistence (Supabase)

Order, inquiry, and future webhook data are stored in Supabase Postgres.

## Supabase project (isolated)

This repository is linked **only** to the Supabase cloud project:

- **Name:** Avelion Wellness
- **Project ref:** `fplcylimedlzvobzkrpr`
- **Region:** us-west-2

No other Supabase projects in the account are linked, modified, or receive migrations from this repo. Schema changes are applied via `supabase db push` against the linked project only.

Link metadata: `supabase/.temp/linked-project.json` (gitignored).
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY` (future client features)
   - `SUPABASE_SERVICE_ROLE_KEY` (server-only — never expose client-side)

## Architecture

| Layer | Path | Role |
|---|---|---|
| Validation | `lib/checkout-validation.ts` | Server catalog pricing & availability |
| Customer | `lib/checkout-customer.ts` | Checkout contact/shipping validation |
| Orchestration | `lib/checkout-service.ts` | Inquiry persistence + purchase placeholder |
| Repository | `lib/orders/repository.ts` | Supabase CRUD for orders/inquiries |
| Types | `lib/orders/types.ts` | Order/inquiry domain types |
| Supabase admin | `lib/supabase/server.ts` | Service-role client (server only) |
| API checkout | `app/api/checkout/route.ts` | POST validated checkout |
| API session | `app/api/checkout/session/route.ts` | GET order status (Supabase) |
| Webhook stub | `app/api/webhooks/stripe/route.ts` | Stripe handler (not implemented) |

## Tables

- `orders` — guest checkout orders, Stripe IDs, payment/fulfillment status
- `order_items` — line items with server-derived catalog fields
- `inquiries` — coming-soon product inquiries (no charge)

## Security

- Server never trusts client-sent price, name, or availability
- RLS enabled on all tables; no public policies — service role used server-side
- Stripe payment confirmation will come from verified webhooks only (future phase)

## Not implemented yet

- Stripe Checkout Session creation
- Stripe webhook processing
- Order confirmation email

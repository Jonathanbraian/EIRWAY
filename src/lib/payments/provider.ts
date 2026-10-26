/**
 * Payment integration point. Phase 2 implements this interface with Stripe:
 *  - createCheckout: create a Checkout Session for a plan_prices row and return its URL
 *  - a webhook (src/app/api/webhooks/payments/route.ts) then writes the subscription
 *    (status active, starts_at, ends_at) using the Supabase service role.
 */
export interface CheckoutRequest {
  userId: string;
  email: string | undefined;
  planPriceId: string;
  locale: string;
  successUrl: string;
  cancelUrl: string;
}

export type CheckoutResult =
  | { ok: true; url: string }
  | { ok: false; reason: "not_configured" | "unavailable" };

export interface PaymentProvider {
  readonly name: string;
  createCheckout(request: CheckoutRequest): Promise<CheckoutResult>;
}

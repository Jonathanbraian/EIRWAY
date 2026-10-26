import type { PaymentProvider } from "./provider";

const notConfigured: PaymentProvider = {
  name: "none",
  async createCheckout() {
    return { ok: false, reason: "not_configured" };
  },
};

/** Select the provider with PAYMENT_PROVIDER (only "none" exists in Phase 1). */
export function getPaymentProvider(): PaymentProvider {
  switch (process.env.PAYMENT_PROVIDER) {
    // case "stripe": return stripeProvider;  // Phase 2
    default:
      return notConfigured;
  }
}

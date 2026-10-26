"use server";

import { redirect } from "next/navigation";
import { getUser } from "@/lib/access";
import { createClient } from "@/lib/supabase/server";
import { siteUrl } from "@/lib/env";
import { getPaymentProvider } from "@/lib/payments";
import { isLocale } from "@/i18n/config";

/**
 * Starts checkout for a plan_prices row. In Phase 1 no provider is configured,
 * so this answers { ok: false, reason: "not_configured" } and the paywall shows
 * a "payments coming soon" message.
 */
export async function startCheckout(locale: string, planPriceId: string): Promise<{ ok: boolean; reason?: string }> {
  const user = await getUser();
  if (!user || !isLocale(locale)) return { ok: false, reason: "unauthenticated" };

  const supabase = await createClient();
  const { data: price } = await supabase.from("plan_prices").select("id").eq("id", planPriceId).eq("active", true).maybeSingle();
  if (!price) return { ok: false, reason: "unavailable" };

  const base = `${siteUrl()}/${locale}/app`;
  const result = await getPaymentProvider().createCheckout({
    userId: user.id,
    email: user.email,
    planPriceId,
    locale,
    successUrl: `${base}?checkout=success`,
    cancelUrl: `${base}/paywall`,
  });
  if (result.ok) redirect(result.url);
  return { ok: false, reason: result.reason };
}

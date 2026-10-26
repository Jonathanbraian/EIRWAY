"use client";

import { useMemo, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { LOCALES, localized, type Locale } from "@/i18n/config";
import type { Catalogue } from "@/lib/types";
import { Icon } from "../icons";
import { Button, ButtonLink } from "../ui/Button";
import { Alert, Badge } from "../ui/Feedback";

export type CheckoutAction = (planPriceId: string) => Promise<{ ok: boolean; reason?: string }>;

/**
 * Tiers and durations come entirely from the database. With `onChoose` (paywall)
 * the CTA starts checkout; without it (public page) it links into the app.
 */
export function PricingTable({ catalogue, onChoose, currentPlanCode }: { catalogue: Catalogue; onChoose?: CheckoutAction; currentPlanCode?: string }) {
  const t = useTranslations("pricing");
  const locale = useLocale() as Locale;
  const durations = useMemo(
    () => [...new Set(catalogue.prices.map((p) => p.duration_months))].sort((a, b) => a - b),
    [catalogue.prices],
  );
  const [duration, setDuration] = useState<number>(durations[0] ?? 1);
  const [pending, setPending] = useState<string | null>(null);
  const [notice, setNotice] = useState<"not_configured" | "unavailable" | null>(null);

  const featureById = useMemo(() => new Map(catalogue.features.map((f) => [f.id, f])), [catalogue.features]);
  const money = (cents: number, currency: string) =>
    new Intl.NumberFormat(LOCALES[locale].intl, { style: "currency", currency, minimumFractionDigits: cents % 100 === 0 ? 0 : 2 }).format(cents / 100);

  async function choose(priceId: string) {
    if (!onChoose) return;
    setPending(priceId);
    setNotice(null);
    try {
      const res = await onChoose(priceId);
      if (!res.ok) setNotice(res.reason === "not_configured" ? "not_configured" : "unavailable");
    } catch {
      setNotice("unavailable");
    } finally {
      setPending(null);
    }
  }

  return (
    <div className="space-y-8">
      <div role="radiogroup" aria-label={t("durationLabel")} className="mx-auto flex w-fit max-w-full flex-wrap justify-center gap-1 rounded-2xl border border-line bg-surface p-1">
        {durations.map((d) => (
          <button
            key={d}
            type="button"
            role="radio"
            aria-checked={duration === d}
            onClick={() => setDuration(d)}
            className={`min-h-11 rounded-full px-4 text-sm font-semibold ${duration === d ? "bg-action text-on-action" : "hover:bg-soft"}`}
          >
            {t("months", { count: d })}
          </button>
        ))}
      </div>

      {notice && <Alert tone="info">{notice === "not_configured" ? t("paymentsSoon") : t("paymentsError")}</Alert>}

      <ul className="grid gap-5 md:grid-cols-3">
        {catalogue.plans.map((plan) => {
          const price = catalogue.prices.find((p) => p.plan_id === plan.id && p.duration_months === duration);
          const included = catalogue.planFeatures.filter((pf) => pf.plan_id === plan.id);
          return (
            <li key={plan.id} className="flex flex-col rounded-lg border border-line bg-surface p-6">
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-xl font-bold">{localized(plan.name, locale)}</h3>
                {currentPlanCode === plan.code && <Badge tone="success">{t("current")}</Badge>}
              </div>
              <p className="mt-4 min-h-12">
                {price ? (
                  <>
                    <span className="font-display text-3xl font-extrabold">{money(price.price_cents, price.currency)}</span>
                    <span className="text-muted"> / {t("months", { count: duration })}</span>
                  </>
                ) : (
                  <span className="text-muted">{t("unavailableDuration")}</span>
                )}
              </p>
              <ul className="my-5 flex-1 space-y-2">
                {included.length === 0 && <li className="text-muted">{t("noFeatures")}</li>}
                {included.map((pf) => {
                  const f = featureById.get(pf.feature_id);
                  if (!f) return null;
                  return (
                    <li key={pf.feature_id} className="flex items-start gap-2">
                      <Icon name="check" className="mt-0.5 size-5 shrink-0 text-action" />
                      <span>
                        {localized(f.name, locale)}
                        {pf.limit_value !== null && <span className="text-muted"> ({t("limit", { count: pf.limit_value })})</span>}
                      </span>
                    </li>
                  );
                })}
              </ul>
              {onChoose ? (
                <Button disabled={!price} loading={pending === price?.id} onClick={() => price && choose(price.id)}>
                  {t("choose")}
                </Button>
              ) : (
                <ButtonLink href="/app/register">{t("getStarted")}</ButtonLink>
              )}
            </li>
          );
        })}
      </ul>
    </div>
  );
}

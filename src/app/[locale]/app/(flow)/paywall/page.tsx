import { getTranslations, setRequestLocale } from "next-intl/server";
import { redirect } from "@/i18n/navigation";
import type { Locale } from "@/i18n/config";
import { requireUser } from "@/lib/access";
import { getCatalogue, getEntitlements } from "@/lib/membership";
import { createClient } from "@/lib/supabase/server";
import { buildMetadata } from "@/lib/metadata";
import { PricingTable } from "@/components/site/PricingTable";
import { EmptyState } from "@/components/ui/Feedback";
import { ButtonLink } from "@/components/ui/Button";
import { startCheckout } from "./actions";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const locale = (await params).locale as Locale;
  const t = await getTranslations({ locale, namespace: "paywall" });
  return buildMetadata({ locale, path: "/app/paywall", title: t("title"), description: t("subtitle"), noIndex: true });
}

export default async function PaywallPage({ params }: { params: Promise<{ locale: string }> }) {
  const locale = (await params).locale as Locale;
  setRequestLocale(locale);
  const { user, profile } = await requireUser(locale);
  if (!profile?.onboarding_completed_at) redirect({ href: "/app/onboarding", locale });
  const t = await getTranslations("paywall");
  const [catalogue, entitlements] = await Promise.all([getCatalogue(await createClient()), getEntitlements(user.id)]);

  return (
    <div className="space-y-8">
      <div className="mx-auto max-w-2xl text-center">
        <h1 className="text-3xl font-extrabold sm:text-4xl">{t("title")}</h1>
        <p className="mt-3 text-lg text-muted">{t("subtitle")}</p>
      </div>
      {catalogue.plans.length > 0 ? (
        <PricingTable
          catalogue={catalogue}
          onChoose={startCheckout.bind(null, locale)}
          currentPlanCode={entitlements.subscription?.planCode}
        />
      ) : (
        <div className="mx-auto max-w-xl">
          <EmptyState icon="clock" title={t("soonTitle")} text={t("soonText")}>
            <ButtonLink href="/app/account" variant="secondary">
              {t("goAccount")}
            </ButtonLink>
          </EmptyState>
        </div>
      )}
      <p className="mx-auto max-w-2xl text-center text-sm text-muted">{t("note")}</p>
    </div>
  );
}

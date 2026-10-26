import { getTranslations, setRequestLocale } from "next-intl/server";
import type { Locale } from "@/i18n/config";
import { requireMember } from "@/lib/access";
import { hasFeatureIn } from "@/lib/membership";
import { buildMetadata } from "@/lib/metadata";
import { ButtonLink } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/Feedback";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const locale = (await params).locale as Locale;
  const t = await getTranslations({ locale, namespace: "aiPage" });
  return buildMetadata({ locale, path: "/app/ai", title: t("title"), description: t("soonText"), noIndex: true });
}

export default async function AiPage({ params }: { params: Promise<{ locale: string }> }) {
  const locale = (await params).locale as Locale;
  setRequestLocale(locale);
  const { entitlements } = await requireMember(locale);
  const t = await getTranslations("aiPage");
  const unlocked = hasFeatureIn(entitlements, "ai_assistant");
  return (
    <div className="mx-auto max-w-xl space-y-6">
      <h1 className="text-3xl font-extrabold">{t("title")}</h1>
      {unlocked ? (
        <EmptyState icon="sparkles" title={t("soonTitle")} text={t("soonText")} />
      ) : (
        <EmptyState icon="lock" title={t("lockedTitle")} text={t("lockedText")}>
          <ButtonLink href="/app/paywall">{t("upgrade")}</ButtonLink>
        </EmptyState>
      )}
      <p className="text-sm text-muted">{t("disclaimer")}</p>
    </div>
  );
}

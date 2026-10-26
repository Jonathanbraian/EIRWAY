import { getTranslations, setRequestLocale } from "next-intl/server";
import { redirect } from "@/i18n/navigation";
import type { Locale } from "@/i18n/config";
import { requireUser } from "@/lib/access";
import { buildMetadata } from "@/lib/metadata";
import { OnboardingWizard } from "@/components/app/OnboardingWizard";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const locale = (await params).locale as Locale;
  const t = await getTranslations({ locale, namespace: "onboarding" });
  return buildMetadata({ locale, path: "/app/onboarding", title: t("pageTitle"), description: t("pageTitle"), noIndex: true });
}

export default async function OnboardingPage({ params }: { params: Promise<{ locale: string }> }) {
  const locale = (await params).locale as Locale;
  setRequestLocale(locale);
  const { user, profile } = await requireUser(locale);
  if (profile?.onboarding_completed_at) redirect({ href: "/app", locale });
  return (
    <div className="mx-auto max-w-xl">
      <OnboardingWizard
        userId={user.id}
        initial={{
          userType: profile?.user_type ?? null,
          journeyStage: profile?.journey_stage ?? null,
          goals: profile?.goals ?? [],
          city: profile?.city ?? "",
        }}
      />
    </div>
  );
}

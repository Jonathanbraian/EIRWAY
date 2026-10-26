import { getTranslations, setRequestLocale } from "next-intl/server";
import { redirect } from "@/i18n/navigation";
import type { Locale } from "@/i18n/config";
import { getUser } from "@/lib/access";
import { buildMetadata } from "@/lib/metadata";
import { WelcomeLanguage } from "@/components/app/WelcomeLanguage";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const locale = (await params).locale as Locale;
  const t = await getTranslations({ locale, namespace: "welcome" });
  return buildMetadata({ locale, path: "/app/welcome", title: t("title"), description: t("subtitle"), noIndex: true });
}

export default async function WelcomePage({ params }: { params: Promise<{ locale: string }> }) {
  const locale = (await params).locale as Locale;
  setRequestLocale(locale);
  if (await getUser()) redirect({ href: "/app", locale });
  const t = await getTranslations("welcome");
  return (
    <>
      <h1 className="text-2xl font-extrabold">{t("title")}</h1>
      <p className="mb-6 mt-2 text-muted">{t("subtitle")}</p>
      <WelcomeLanguage />
    </>
  );
}

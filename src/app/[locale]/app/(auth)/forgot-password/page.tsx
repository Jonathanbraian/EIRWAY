import { getTranslations, setRequestLocale } from "next-intl/server";
import type { Locale } from "@/i18n/config";
import { buildMetadata } from "@/lib/metadata";
import { ForgotPasswordForm } from "@/components/app/AuthForms";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const locale = (await params).locale as Locale;
  const t = await getTranslations({ locale, namespace: "auth" });
  return buildMetadata({ locale, path: "/app/forgot-password", title: t("forgot.title"), description: t("forgot.subtitle"), noIndex: true });
}

export default async function ForgotPasswordPage({ params }: { params: Promise<{ locale: string }> }) {
  const locale = (await params).locale as Locale;
  setRequestLocale(locale);
  const t = await getTranslations("auth");
  return (
    <>
      <h1 className="text-2xl font-extrabold">{t("forgot.title")}</h1>
      <p className="mb-6 mt-2 text-muted">{t("forgot.subtitle")}</p>
      <ForgotPasswordForm />
    </>
  );
}

import { getTranslations, setRequestLocale } from "next-intl/server";
import type { Locale } from "@/i18n/config";
import { buildMetadata } from "@/lib/metadata";
import { ResetPasswordForm } from "@/components/app/AuthForms";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const locale = (await params).locale as Locale;
  const t = await getTranslations({ locale, namespace: "auth" });
  return buildMetadata({ locale, path: "/app/reset-password", title: t("reset.title"), description: t("reset.subtitle"), noIndex: true });
}

// The recovery link signs the user in; they stay here to choose a new password.
export default async function ResetPasswordPage({ params }: { params: Promise<{ locale: string }> }) {
  const locale = (await params).locale as Locale;
  setRequestLocale(locale);
  const t = await getTranslations("auth");
  return (
    <>
      <h1 className="text-2xl font-extrabold">{t("reset.title")}</h1>
      <p className="mb-6 mt-2 text-muted">{t("reset.subtitle")}</p>
      <ResetPasswordForm />
    </>
  );
}

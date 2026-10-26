import { getTranslations, setRequestLocale } from "next-intl/server";
import { redirect } from "@/i18n/navigation";
import type { Locale } from "@/i18n/config";
import { getUser } from "@/lib/access";
import { buildMetadata } from "@/lib/metadata";
import { RegisterForm } from "@/components/app/AuthForms";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const locale = (await params).locale as Locale;
  const t = await getTranslations({ locale, namespace: "auth" });
  return buildMetadata({ locale, path: "/app/register", title: t("register.title"), description: t("register.subtitle"), noIndex: true });
}

export default async function RegisterPage({ params }: { params: Promise<{ locale: string }> }) {
  const locale = (await params).locale as Locale;
  setRequestLocale(locale);
  if (await getUser()) redirect({ href: "/app", locale });
  const t = await getTranslations("auth");
  return (
    <>
      <h1 className="text-2xl font-extrabold">{t("register.title")}</h1>
      <p className="mb-6 mt-2 text-muted">{t("register.subtitle")}</p>
      <RegisterForm />
    </>
  );
}

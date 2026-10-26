import { getTranslations, setRequestLocale } from "next-intl/server";
import { redirect } from "@/i18n/navigation";
import type { Locale } from "@/i18n/config";
import { getUser } from "@/lib/access";
import { buildMetadata } from "@/lib/metadata";
import { LoginForm } from "@/components/app/AuthForms";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const locale = (await params).locale as Locale;
  const t = await getTranslations({ locale, namespace: "auth" });
  return buildMetadata({ locale, path: "/app/login", title: t("login.title"), description: t("login.subtitle"), noIndex: true });
}

export default async function LoginPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ error?: string }>;
}) {
  const locale = (await params).locale as Locale;
  const sp = await searchParams;
  setRequestLocale(locale);
  if (await getUser()) redirect({ href: "/app", locale });
  const t = await getTranslations("auth");
  return (
    <>
      <h1 className="text-2xl font-extrabold">{t("login.title")}</h1>
      <p className="mb-6 mt-2 text-muted">{t("login.subtitle")}</p>
      <LoginForm linkError={sp.error === "link"} />
    </>
  );
}

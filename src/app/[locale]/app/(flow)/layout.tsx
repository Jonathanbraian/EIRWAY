import { setRequestLocale } from "next-intl/server";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import type { Locale } from "@/i18n/config";
import { requireUser } from "@/lib/access";
import { Logo } from "@/components/Logo";
import { LanguageSwitcher } from "@/components/LanguageSwitcher";

function Header() {
  const t = useTranslations("nav");
  return (
    <header className="mx-auto flex w-full max-w-5xl flex-wrap items-center justify-between gap-x-3 gap-y-2 px-4 py-4">
      <Logo />
      <div className="flex items-center gap-2">
        <LanguageSwitcher />
        <Link href="/app/account" className="min-h-11 whitespace-nowrap rounded-md px-3 py-2.5 font-semibold text-action hover:bg-soft">
          {t("account")}
        </Link>
      </div>
    </header>
  );
}

/** Onboarding and paywall: signed-in users only, reachable without a membership. */
export default async function FlowLayout({ children, params }: { children: React.ReactNode; params: Promise<{ locale: string }> }) {
  const locale = (await params).locale as Locale;
  setRequestLocale(locale);
  await requireUser(locale);
  return (
    <>
      <Header />
      <main id="main" className="mx-auto w-full max-w-5xl px-4 pb-16 pt-4">
        {children}
      </main>
    </>
  );
}

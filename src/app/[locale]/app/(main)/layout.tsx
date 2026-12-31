import { setRequestLocale } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import type { Locale } from "@/i18n/config";
import { requireUser } from "@/lib/access";
import { getEntitlements, hasActiveMembership } from "@/lib/membership";
import { Logo } from "@/components/Logo";
import { LanguageSwitcher } from "@/components/LanguageSwitcher";
import { BottomNav, TopNav } from "@/components/app/AppNav";

export default async function MainLayout({ children, params }: { children: React.ReactNode; params: Promise<{ locale: string }> }) {
  const locale = (await params).locale as Locale;
  setRequestLocale(locale);
  const { user } = await requireUser(locale);
  // Without an active membership the only reachable destination here is the account.
  const restricted = !hasActiveMembership(await getEntitlements(user.id));
  return (
    <>
      <header className="border-b border-line bg-surface">
        <div className="mx-auto flex h-16 w-full max-w-5xl items-center justify-between gap-3 px-4">
          <Link href="/app">
            <span className="sm:hidden">
              <Logo symbol />
            </span>
            <span className="hidden sm:block">
              <Logo />
            </span>
          </Link>
          <TopNav restricted={restricted} />
          <LanguageSwitcher />
        </div>
      </header>
      <main id="main" className="mx-auto w-full max-w-5xl px-4 pb-28 pt-6 md:pb-12">
        {children}
      </main>
      <BottomNav restricted={restricted} />
    </>
  );
}

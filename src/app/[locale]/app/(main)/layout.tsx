import { setRequestLocale } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import type { Locale } from "@/i18n/config";
import { requireUser } from "@/lib/access";
import { initialsOf } from "@/lib/journey";
import { getEntitlements, hasActiveMembership } from "@/lib/membership";
import { Logo } from "@/components/Logo";
import { AppHeaderActions } from "@/components/app/AppHeaderActions";
import { BottomNav, TopNav } from "@/components/app/AppNav";

export default async function MainLayout({ children, params }: { children: React.ReactNode; params: Promise<{ locale: string }> }) {
  const locale = (await params).locale as Locale;
  setRequestLocale(locale);
  const { user, profile } = await requireUser(locale);
  // Without an active membership the only reachable destination here is the account.
  const restricted = !hasActiveMembership(await getEntitlements(user.id));
  return (
    <>
      <header className="border-b border-line bg-surface">
        <div className="mx-auto flex h-16 w-full max-w-5xl items-center justify-between gap-3 px-4">
          <Link href="/app" className="shrink-0">
            <Logo />
          </Link>
          <TopNav restricted={restricted} />
          <AppHeaderActions initials={initialsOf(profile?.full_name, user.email)} />
        </div>
      </header>
      <main id="main" className="mx-auto w-full max-w-[640px] px-4 pb-28 pt-6 md:pb-12">
        {children}
      </main>
      <BottomNav restricted={restricted} />
    </>
  );
}

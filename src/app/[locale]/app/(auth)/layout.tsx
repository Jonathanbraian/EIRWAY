import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { isSupabaseConfigured } from "@/lib/env";
import { Logo } from "@/components/Logo";
import { LanguageSwitcher } from "@/components/LanguageSwitcher";
import { Alert } from "@/components/ui/Feedback";

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  const t = useTranslations("errors");
  return (
    <div className="mx-auto flex min-h-dvh w-full max-w-md flex-col px-4 py-6">
      <header className="mb-8 flex items-center justify-between">
        <Link href="/" aria-label={t("backHome")}>
          <Logo />
        </Link>
        <LanguageSwitcher />
      </header>
      <main id="main" className="flex-1">
        {!isSupabaseConfigured() && (
          <div className="mb-6">
            <Alert tone="error">{t("notConfigured")}</Alert>
          </div>
        )}
        <div className="rounded-lg border border-line bg-surface p-6 shadow-sm">{children}</div>
      </main>
    </div>
  );
}

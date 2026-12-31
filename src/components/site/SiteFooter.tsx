import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import Image from "next/image";
import { LanguageSwitcher } from "../LanguageSwitcher";
import { NexyssCredit } from "../NexyssCredit";
import { SocialLinks } from "../SocialLinks";

export function SiteFooter() {
  const t = useTranslations("footer");
  const tNav = useTranslations("nav");
  const col = "space-y-2";
  const link = "text-on-deep-muted hover:text-on-deep underline-offset-4 hover:underline";
  return (
    <footer className="bg-deep text-on-deep">
      <div className="mx-auto w-full max-w-6xl px-4 py-12 sm:px-6">
        <div className="grid gap-10 md:grid-cols-[1.4fr_1fr_1fr]">
          <div className="space-y-4">
            {/* The tagline is part of the logo image. */}
            <Image src="/brand/logo-full-light.png" alt={t("logoAlt")} width={1079} height={886} className="h-auto w-[130px] sm:w-[150px]" />
            <SocialLinks tone="dark" />
            <LanguageSwitcher onDark />
          </div>
          <nav aria-label={t("exploreLabel")}>
            <h2 className="mb-3 text-base font-bold">{t("explore")}</h2>
            <ul className={col}>
              <li><Link className={link} href="/features">{tNav("features")}</Link></li>
              <li><Link className={link} href="/membership">{tNav("membership")}</Link></li>
              <li><Link className={link} href="/about">{tNav("about")}</Link></li>
              <li><Link className={link} href="/contact">{tNav("contact")}</Link></li>
            </ul>
          </nav>
          <nav aria-label={t("legalLabel")}>
            <h2 className="mb-3 text-base font-bold">{t("legal")}</h2>
            <ul className={col}>
              <li><Link className={link} href="/legal/terms">{t("terms")}</Link></li>
              <li><Link className={link} href="/legal/privacy">{t("privacy")}</Link></li>
              <li><Link className={link} href="/legal/cookies">{t("cookies")}</Link></li>
            </ul>
          </nav>
        </div>
        <p className="mt-10 border-t border-on-deep-muted/30 pt-6 text-sm text-on-deep-muted">{t("disclaimer")}</p>
        <div className="mt-3 flex flex-col gap-1 text-sm text-on-deep-muted sm:flex-row sm:items-center sm:justify-between">
          <p>
            <span translate="no">EIRWAY</span> {t("rights", { year: new Date().getFullYear() })}
          </p>
          <NexyssCredit tone="dark" />
        </div>
      </div>
    </footer>
  );
}

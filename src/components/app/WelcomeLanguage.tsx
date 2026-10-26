"use client";

import { useEffect, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { Link, usePathname, useRouter } from "@/i18n/navigation";
import { LOCALES, locales, suggestLocale, type Locale } from "@/i18n/config";
import { Icon } from "../icons";
import { ButtonLink } from "../ui/Button";
import { Badge } from "../ui/Feedback";

/** First screen of the app: pick the language (browser language is suggested). */
export function WelcomeLanguage() {
  const t = useTranslations("welcome");
  const locale = useLocale() as Locale;
  const router = useRouter();
  const pathname = usePathname();
  const [suggested, setSuggested] = useState<Locale | null>(null);

  useEffect(() => {
    setSuggested(suggestLocale(navigator.languages?.length ? navigator.languages : [navigator.language]));
  }, []);

  return (
    <div className="space-y-6">
      <div role="radiogroup" aria-label={t("choose")} className="space-y-3">
        {locales.map((l) => (
          <button
            key={l}
            type="button"
            role="radio"
            aria-checked={locale === l}
            lang={LOCALES[l].hreflang}
            onClick={() => l !== locale && router.replace(pathname, { locale: l })}
            className={`flex min-h-14 w-full items-center justify-between gap-3 rounded-md border-2 px-4 text-start text-lg font-semibold ${
              locale === l ? "border-action bg-soft" : "border-line bg-surface hover:bg-soft"
            }`}
          >
            <span className="flex items-center gap-3">
              <Icon name="globe" className="size-6 text-action" />
              {LOCALES[l].label}
            </span>
            <span className="flex items-center gap-2">
              {suggested === l && <Badge tone="accent">{t("suggested")}</Badge>}
              {locale === l && <Icon name="check" className="size-6 text-action" />}
            </span>
          </button>
        ))}
      </div>
      <ButtonLink href="/app/register" className="w-full">
        {t("continue")}
      </ButtonLink>
      <p className="text-center text-sm text-muted">
        {t("haveAccount")}{" "}
        <Link href="/app/login" className="font-semibold text-action underline">
          {t("login")}
        </Link>
      </p>
    </div>
  );
}

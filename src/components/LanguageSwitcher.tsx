"use client";

import { useLocale, useTranslations } from "next-intl";
import { useParams } from "next/navigation";
import { usePathname, useRouter } from "@/i18n/navigation";
import { LOCALES, locales, type Locale } from "@/i18n/config";
import { Icon } from "./icons";

export function LanguageSwitcher({ onDark = false }: { onDark?: boolean }) {
  const t = useTranslations("language");
  const locale = useLocale();
  const router = useRouter();
  const pathname = usePathname();
  const params = useParams();

  return (
    <label
      className={`inline-flex min-h-11 items-center gap-2 rounded-md border px-2 text-sm ${
        onDark ? "border-on-deep-muted/40 text-on-deep" : "border-line bg-surface text-ink"
      }`}
    >
      <Icon name="globe" className="size-5 shrink-0" />
      <span className="sr-only">{t("label")}</span>
      <select
        value={locale}
        onChange={(e) => {
          // @ts-expect-error pathname and params always match for the current route
          router.replace({ pathname, params }, { locale: e.target.value as Locale });
        }}
        className={`cursor-pointer bg-transparent py-2 pe-1 font-medium ${onDark ? "[&>option]:text-ink" : ""}`}
      >
        {locales.map((l) => (
          <option key={l} value={l} lang={LOCALES[l].hreflang}>
            {LOCALES[l].label}
          </option>
        ))}
      </select>
    </label>
  );
}

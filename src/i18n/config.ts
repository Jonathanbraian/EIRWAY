/**
 * Locale registry. To add a language: create src/messages/<code>.json and add
 * one entry here. Nothing else needs to change.
 */
export const LOCALES = {
  en: { label: "English", dir: "ltr", hreflang: "en", ogLocale: "en_IE", intl: "en" },
  "pt-br": { label: "Português (Brasil)", dir: "ltr", hreflang: "pt-BR", ogLocale: "pt_BR", intl: "pt-BR" },
  es: { label: "Español", dir: "ltr", hreflang: "es", ogLocale: "es_ES", intl: "es" },
} as const;

export type Locale = keyof typeof LOCALES;
export const locales = Object.keys(LOCALES) as Locale[];
export const defaultLocale: Locale = "en";

export function isLocale(value: string | undefined | null): value is Locale {
  return !!value && Object.prototype.hasOwnProperty.call(LOCALES, value);
}

export function getDir(locale: Locale): "ltr" | "rtl" {
  return LOCALES[locale].dir;
}

/** Picks the best supported locale for a list of BCP 47 tags (e.g. navigator.languages). */
export function suggestLocale(tags: readonly string[]): Locale {
  for (const raw of tags) {
    const tag = raw.toLowerCase();
    if (isLocale(tag)) return tag;
    const primary = tag.split("-")[0];
    const match = locales.find((l) => l === primary) ?? locales.find((l) => l.split("-")[0] === primary);
    if (match) return match;
  }
  return defaultLocale;
}

/** Reads a jsonb "name per locale" value, falling back to the default locale. */
export function localized(value: Record<string, string> | null | undefined, locale: string): string {
  if (!value) return "";
  return value[locale] ?? value[defaultLocale] ?? Object.values(value)[0] ?? "";
}

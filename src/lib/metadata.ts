import type { Metadata } from "next";
import { LOCALES, locales, type Locale } from "@/i18n/config";
import { siteUrl } from "./env";

/** Localised metadata with canonical + hreflang alternates. `path` is locale-less, e.g. "/features". */
export function buildMetadata(opts: {
  locale: Locale;
  path?: string;
  title?: string;
  description: string;
  noIndex?: boolean;
}): Metadata {
  const path = opts.path === "/" ? "" : (opts.path ?? "");
  const base = siteUrl();
  const languages: Record<string, string> = {};
  for (const l of locales) languages[LOCALES[l].hreflang] = `${base}/${l}${path}`;
  languages["x-default"] = `${base}/en${path}`;
  const url = `${base}/${opts.locale}${path}`;
  return {
    title: opts.title,
    description: opts.description,
    alternates: { canonical: url, languages },
    openGraph: {
      title: opts.title ?? "EIRWAY",
      description: opts.description,
      url,
      siteName: "EIRWAY",
      locale: LOCALES[opts.locale].ogLocale,
      type: "website",
    },
    robots: opts.noIndex ? { index: false, follow: false } : undefined,
  };
}

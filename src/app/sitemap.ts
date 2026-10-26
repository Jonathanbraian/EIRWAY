import type { MetadataRoute } from "next";
import { LOCALES, locales } from "@/i18n/config";
import { siteUrl } from "@/lib/env";

const PATHS = ["", "/features", "/membership", "/about", "/contact", "/legal/terms", "/legal/privacy", "/legal/cookies"];

export default function sitemap(): MetadataRoute.Sitemap {
  const base = siteUrl();
  return PATHS.flatMap((path) =>
    locales.map((locale) => ({
      url: `${base}/${locale}${path}`,
      changeFrequency: "weekly" as const,
      priority: path === "" ? 1 : 0.7,
      alternates: {
        languages: Object.fromEntries(locales.map((l) => [LOCALES[l].hreflang, `${base}/${l}${path}`])),
      },
    })),
  );
}

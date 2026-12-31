import type { Metadata, Viewport } from "next";
import { Inter, Noto_Sans, Plus_Jakarta_Sans } from "next/font/google";
import { notFound } from "next/navigation";
import { hasLocale, NextIntlClientProvider } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { getDir, locales, type Locale } from "@/i18n/config";
import { routing } from "@/i18n/routing";
import { siteUrl } from "@/lib/env";
import { RegisterServiceWorker } from "@/components/RegisterServiceWorker";
import { UtmCapture } from "@/components/UtmCapture";
import "@/styles/globals.css";

const inter = Inter({
  subsets: ["latin", "latin-ext", "cyrillic", "greek", "vietnamese"],
  variable: "--font-inter",
  display: "swap",
});
const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin", "latin-ext", "vietnamese"],
  variable: "--font-jakarta",
  display: "swap",
});
// Fallback for scripts the two brand fonts do not cover.
const noto = Noto_Sans({
  subsets: ["latin", "latin-ext", "cyrillic", "greek", "devanagari"],
  variable: "--font-noto",
  display: "swap",
  preload: false,
});

export function generateStaticParams() {
  return locales.map((locale) => ({ locale }));
}

export const viewport: Viewport = {
  themeColor: "#01291C",
  width: "device-width",
  initialScale: 1,
};

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const locale = (await params).locale as Locale;
  const t = await getTranslations({ locale, namespace: "meta" });
  return {
    metadataBase: new URL(siteUrl()),
    title: { default: t("title"), template: "%s | EIRWAY" },
    description: t("description"),
    applicationName: "EIRWAY",
    manifest: "/manifest.webmanifest",
    icons: {
      icon: [
        { url: "/icons/favicon.ico", sizes: "any" },
        { url: "/icons/favicon-16.png", type: "image/png", sizes: "16x16" },
        { url: "/icons/favicon-32.png", type: "image/png", sizes: "32x32" },
        { url: "/icons/favicon-48.png", type: "image/png", sizes: "48x48" },
      ],
      apple: "/icons/apple-touch-icon.png",
    },
    appleWebApp: { capable: true, title: "EIRWAY", statusBarStyle: "default" },
  };
}

export default async function LocaleLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const locale = (await params).locale as Locale;
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);
  const t = await getTranslations("common");

  return (
    <html lang={locale} dir={getDir(locale as Locale)} className={`${inter.variable} ${jakarta.variable} ${noto.variable}`}>
      <body>
        <NextIntlClientProvider>
          <a href="#main" className="skip-link">
            {t("skipToContent")}
          </a>
          <UtmCapture />
          {children}
          <RegisterServiceWorker />
        </NextIntlClientProvider>
      </body>
    </html>
  );
}

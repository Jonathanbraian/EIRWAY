import { notFound } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { buildMetadata } from "@/lib/metadata";
import { locales, type Locale } from "@/i18n/config";
import { Container, Section } from "@/components/ui/Container";
import { Alert } from "@/components/ui/Feedback";

const DOCS = ["terms", "privacy", "cookies"] as const;
type Doc = (typeof DOCS)[number];

export function generateStaticParams() {
  return locales.flatMap((locale) => DOCS.map((doc) => ({ locale, doc })));
}

export async function generateMetadata({ params }: { params: Promise<{ locale: string; doc: string }> }) {
  const { locale: rawLocale, doc } = await params;
  const locale = rawLocale as Locale;
  if (!DOCS.includes(doc as Doc)) return {};
  const t = await getTranslations({ locale, namespace: "legal" });
  return buildMetadata({ locale, path: `/legal/${doc}`, title: t(`${doc as Doc}.title`), description: t("placeholder") });
}

export default async function LegalPage({ params }: { params: Promise<{ locale: string; doc: string }> }) {
  const { locale: rawLocale, doc } = await params;
  const locale = rawLocale as Locale;
  if (!DOCS.includes(doc as Doc)) notFound();
  setRequestLocale(locale);
  const t = await getTranslations("legal");
  return (
    <Section>
      <Container narrow>
        <h1 className="text-4xl font-extrabold">{t(`${doc as Doc}.title`)}</h1>
        <div className="mt-6">
          <Alert tone="info">{t("placeholder")}</Alert>
        </div>
      </Container>
    </Section>
  );
}

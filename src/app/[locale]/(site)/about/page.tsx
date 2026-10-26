import { getTranslations, setRequestLocale } from "next-intl/server";
import { useTranslations } from "next-intl";
import { buildMetadata } from "@/lib/metadata";
import type { Locale } from "@/i18n/config";
import { Container, Section } from "@/components/ui/Container";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const locale = (await params).locale as Locale;
  const t = await getTranslations({ locale, namespace: "aboutPage" });
  return buildMetadata({ locale, path: "/about", title: t("title"), description: t("intro") });
}

export default async function AboutPage({ params }: { params: Promise<{ locale: string }> }) {
  const locale = (await params).locale as Locale;
  setRequestLocale(locale);
  return <About />;
}

function About() {
  const t = useTranslations("aboutPage");
  return (
    <Section>
      <Container narrow>
        <h1 className="text-4xl font-extrabold">{t("title")}</h1>
        <p className="mt-4 text-lg text-muted">{t("intro")}</p>
        {(["mission", "independent", "limits"] as const).map((k) => (
          <div key={k} className="mt-10">
            <h2 className="text-2xl font-bold">{t(`${k}.title`)}</h2>
            <p className="mt-3 text-muted">{t(`${k}.text`)}</p>
          </div>
        ))}
      </Container>
    </Section>
  );
}

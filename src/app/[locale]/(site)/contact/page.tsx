import { getTranslations, setRequestLocale } from "next-intl/server";
import { useTranslations } from "next-intl";
import { buildMetadata } from "@/lib/metadata";
import type { Locale } from "@/i18n/config";
import { contactEmail } from "@/lib/env";
import { Container, Section } from "@/components/ui/Container";
import { EmptyState } from "@/components/ui/Feedback";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const locale = (await params).locale as Locale;
  const t = await getTranslations({ locale, namespace: "contactPage" });
  return buildMetadata({ locale, path: "/contact", title: t("title"), description: t("intro") });
}

export default async function ContactPage({ params }: { params: Promise<{ locale: string }> }) {
  const locale = (await params).locale as Locale;
  setRequestLocale(locale);
  return <Contact />;
}

function Contact() {
  const t = useTranslations("contactPage");
  return (
    <Section>
      <Container narrow>
        <h1 className="text-4xl font-extrabold">{t("title")}</h1>
        <p className="mt-4 text-lg text-muted">{t("intro")}</p>
        <div className="mt-8">
          {contactEmail ? (
            <div className="rounded-lg border border-line bg-surface p-6">
              <p className="text-sm font-semibold text-muted">{t("emailLabel")}</p>
              <a className="mt-1 inline-block text-xl font-bold text-action underline" href={`mailto:${contactEmail}`}>
                {contactEmail}
              </a>
              <p className="mt-4 text-sm text-muted">{t("responseNote")}</p>
            </div>
          ) : (
            <EmptyState icon="chat" title={t("soonTitle")} text={t("soonText")} />
          )}
        </div>
      </Container>
    </Section>
  );
}

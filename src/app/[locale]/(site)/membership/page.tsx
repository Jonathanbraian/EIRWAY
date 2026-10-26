import { getTranslations, setRequestLocale } from "next-intl/server";
import { buildMetadata } from "@/lib/metadata";
import type { Locale } from "@/i18n/config";
import { getCatalogue } from "@/lib/membership";
import { Container, Section } from "@/components/ui/Container";
import { EmptyState } from "@/components/ui/Feedback";
import { PricingTable } from "@/components/site/PricingTable";
import { LeadForm } from "@/components/site/LeadForm";

// Plans and prices are read from the database and refreshed every 5 minutes.
export const revalidate = 300;

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const locale = (await params).locale as Locale;
  const t = await getTranslations({ locale, namespace: "membershipPage" });
  return buildMetadata({ locale, path: "/membership", title: t("title"), description: t("intro") });
}

export default async function MembershipPage({ params }: { params: Promise<{ locale: string }> }) {
  const locale = (await params).locale as Locale;
  setRequestLocale(locale);
  const t = await getTranslations("membershipPage");
  const catalogue = await getCatalogue();

  return (
    <Section>
      <Container>
        <h1 className="text-4xl font-extrabold">{t("title")}</h1>
        <p className="mt-4 max-w-2xl text-lg text-muted">{t("intro")}</p>
        <div className="mt-10">
          {catalogue.plans.length > 0 ? (
            <PricingTable catalogue={catalogue} />
          ) : (
            <div className="grid gap-8 lg:grid-cols-2">
              <EmptyState icon="clock" title={t("soonTitle")} text={t("soonText")} />
              <div className="rounded-lg border border-line bg-surface p-6">
                <h2 className="mb-4 text-xl font-bold">{t("soonFormTitle")}</h2>
                <LeadForm source="membership_coming_soon" idPrefix="membership" />
              </div>
            </div>
          )}
        </div>
        <p className="mt-8 text-sm text-muted">{t("note")}</p>
      </Container>
    </Section>
  );
}

import { getTranslations, setRequestLocale } from "next-intl/server";
import { useTranslations } from "next-intl";
import { buildMetadata } from "@/lib/metadata";
import type { Locale } from "@/i18n/config";
import { MODULES } from "@/lib/modules";
import { Icon } from "@/components/icons";
import { ButtonLink } from "@/components/ui/Button";
import { Container, Section } from "@/components/ui/Container";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const locale = (await params).locale as Locale;
  const t = await getTranslations({ locale, namespace: "featuresPage" });
  return buildMetadata({ locale, path: "/features", title: t("title"), description: t("intro") });
}

export default async function FeaturesPage({ params }: { params: Promise<{ locale: string }> }) {
  const locale = (await params).locale as Locale;
  setRequestLocale(locale);
  return <Features />;
}

function Features() {
  const t = useTranslations("featuresPage");
  const tMod = useTranslations("modules");
  return (
    <Section>
      <Container>
        <h1 className="text-4xl font-extrabold">{t("title")}</h1>
        <p className="mt-4 max-w-2xl text-lg text-muted">{t("intro")}</p>
        <ul className="mt-10 grid gap-5 md:grid-cols-2">
          {MODULES.map((m) => (
            <li key={m.key} className="flex gap-4 rounded-lg border border-line bg-surface p-6">
              <span className="flex size-12 shrink-0 items-center justify-center rounded-md bg-soft text-action">
                <Icon name={m.icon} />
              </span>
              <div>
                <h2 className="text-xl font-bold">{tMod(`${m.key}.name`)}</h2>
                <p className="mt-2 text-muted">{tMod(`${m.key}.long`)}</p>
              </div>
            </li>
          ))}
        </ul>
        <p className="mt-8 rounded-md bg-soft p-4 text-sm">{t("note")}</p>
        <div className="mt-8">
          <ButtonLink href="/membership">{t("cta")}</ButtonLink>
        </div>
      </Container>
    </Section>
  );
}

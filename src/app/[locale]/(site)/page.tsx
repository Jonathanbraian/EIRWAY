import { getTranslations, setRequestLocale } from "next-intl/server";
import Image from "next/image";
import { useTranslations } from "next-intl";
import { buildMetadata } from "@/lib/metadata";
import type { Locale } from "@/i18n/config";
import { MODULES } from "@/lib/modules";
import { Icon } from "@/components/icons";
import { ModuleImage } from "@/components/ModuleImage";
import { TightStops } from "@/components/TightStops";
import { ButtonLink } from "@/components/ui/Button";
import { Container, Section } from "@/components/ui/Container";
import { LeadForm } from "@/components/site/LeadForm";
import { FeedbackForm } from "@/components/site/FeedbackForm";
import { Testimonials } from "@/components/site/Testimonials";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const locale = (await params).locale as Locale;
  const t = await getTranslations({ locale, namespace: "meta" });
  return buildMetadata({ locale, path: "/", title: t("title"), description: t("description") });
}

// Approved feedback is read from the database and refreshed every 5 minutes.
export const revalidate = 300;

export default async function LandingPage({ params }: { params: Promise<{ locale: string }> }) {
  const locale = (await params).locale as Locale;
  setRequestLocale(locale);
  return <Landing testimonials={<Testimonials locale={locale} />} />;
}

function Landing({ testimonials }: { testimonials: React.ReactNode }) {
  const tFb = useTranslations("feedback");
  const t = useTranslations("landing");
  const tMod = useTranslations("modules");
  const problems = ["scattered", "language", "trust"] as const;
  const steps = ["join", "tell", "explore"] as const;

  return (
    <>
      <section className="bg-deep text-on-deep">
        <Container className="py-12 sm:py-20">
          <div className="grid items-center gap-8 lg:grid-cols-[1.2fr_1fr] lg:gap-12">
            <Image
              src="/brand/logo-full-light.png"
              alt=""
              width={1079}
              height={886}
              priority
              className="order-first mx-auto h-auto w-[150px] lg:order-last lg:w-full lg:max-w-[400px]"
            />
            <div className="space-y-6">
              <p className="inline-block rounded-full bg-accent px-3 py-1 text-sm font-bold text-on-accent">{t("hero.badge")}</p>
              <h1 className="text-4xl font-extrabold sm:text-5xl">
                <TightStops>{t("hero.title")}</TightStops>
              </h1>
              <p className="max-w-xl text-lg text-on-deep-muted">{t("hero.subtitle")}</p>
              <div className="flex flex-wrap gap-3">
                <ButtonLink href="#join" variant="onDark">
                  {t("hero.cta")}
                </ButtonLink>
                <ButtonLink href="/features" variant="ghost" className="!text-on-deep hover:!bg-white/10">
                  {t("hero.secondary")}
                </ButtonLink>
              </div>
            </div>
          </div>
          <ul className="mt-12 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6" aria-label={t("modules.title")}>
            {MODULES.slice(0, 6).map((m) => (
              <li key={m.key} className="flex items-center gap-3 rounded-md bg-white/10 p-3">
                <span className="flex size-10 shrink-0 items-center justify-center rounded-md bg-surface">
                  <ModuleImage moduleKey={m.key} className="size-8" />
                </span>
                <span className="font-semibold">{tMod(`${m.key}.name`)}</span>
              </li>
            ))}
          </ul>
        </Container>
      </section>

      <Section>
        <Container>
          <h2 className="max-w-2xl text-3xl font-extrabold">
            <TightStops>{t("problem.title")}</TightStops>
          </h2>
          <ul className="mt-8 grid gap-5 md:grid-cols-3">
            {problems.map((k) => (
              <li key={k} className="rounded-lg border border-line bg-surface p-6">
                <h3 className="text-lg font-bold">{t(`problem.items.${k}.title`)}</h3>
                <p className="mt-2 text-muted">{t(`problem.items.${k}.text`)}</p>
              </li>
            ))}
          </ul>
        </Container>
      </Section>

      <Section tone="white">
        <Container className="grid gap-8 lg:grid-cols-2 lg:items-center">
          <div>
            <h2 className="text-3xl font-extrabold">
              <TightStops>{t("solution.title")}</TightStops>
            </h2>
            <p className="mt-4 text-lg text-muted">{t("solution.text")}</p>
          </div>
          <ul className="space-y-3">
            {(["one", "two", "three"] as const).map((k) => (
              <li key={k} className="flex items-start gap-3 rounded-md bg-soft p-4">
                <Icon name="check" className="mt-0.5 size-6 shrink-0 text-action" />
                <span className="font-medium">{t(`solution.points.${k}`)}</span>
              </li>
            ))}
          </ul>
        </Container>
      </Section>

      <Section>
        <Container>
          <h2 className="text-3xl font-extrabold">{t("modules.title")}</h2>
          <p className="mt-3 max-w-2xl text-muted">{t("modules.intro")}</p>
          <ul className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {MODULES.map((m) => (
              <li key={m.key} className="rounded-lg border border-line bg-surface p-6">
                <ModuleImage moduleKey={m.key} className="mb-4 size-14" />
                <h3 className="text-lg font-bold">{tMod(`${m.key}.name`)}</h3>
                <p className="mt-2 text-muted">{tMod(`${m.key}.description`)}</p>
              </li>
            ))}
          </ul>
        </Container>
      </Section>

      <Section tone="white">
        <Container>
          <h2 className="text-3xl font-extrabold">{t("how.title")}</h2>
          <ol className="mt-8 grid gap-5 md:grid-cols-3">
            {steps.map((k, i) => (
              <li key={k} className="rounded-lg border border-line p-6">
                <span className="mb-3 flex size-9 items-center justify-center rounded-full bg-action font-bold text-on-action">{i + 1}</span>
                <h3 className="text-lg font-bold">{t(`how.steps.${k}.title`)}</h3>
                <p className="mt-2 text-muted">{t(`how.steps.${k}.text`)}</p>
              </li>
            ))}
          </ol>
        </Container>
      </Section>

      {testimonials}

      <Section>
        <Container>
          <div className="grid gap-8 rounded-[2rem] bg-deep p-6 text-on-deep sm:p-10 lg:grid-cols-[1fr_1.3fr] lg:gap-12">
            <div className="space-y-4 lg:pt-4">
              <h2 className="text-3xl font-extrabold">{tFb("title")}</h2>
              <p className="text-lg text-on-deep-muted">{tFb("subtitle")}</p>
            </div>
            <div className="rounded-lg bg-surface p-5 text-ink sm:p-8">
              <FeedbackForm />
            </div>
          </div>
        </Container>
      </Section>

      <Section id="join" tone="deep">
        <Container className="grid gap-10 lg:grid-cols-[1fr_1.2fr]">
          <div className="space-y-4">
            <h2 className="text-3xl font-extrabold">{t("cta.title")}</h2>
            <p className="text-lg text-on-deep-muted">{t("cta.text")}</p>
          </div>
          <div className="rounded-lg bg-surface p-6 text-ink sm:p-8">
            <LeadForm source="landing" idPrefix="landing" />
          </div>
        </Container>
      </Section>
    </>
  );
}

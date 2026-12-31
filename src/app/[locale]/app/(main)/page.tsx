import { getTranslations, setRequestLocale } from "next-intl/server";
import { LOCALES, localized, type Locale } from "@/i18n/config";
import { requireMember } from "@/lib/access";
import { getJourney, nextUp, progressOf } from "@/lib/journey";
import { buildMetadata } from "@/lib/metadata";
import { JOURNEY_STAGES } from "@/lib/types";
import { Link } from "@/i18n/navigation";
import { AskAiCard } from "@/components/app/AskAiCard";
import { Greeting } from "@/components/app/Greeting";
import { JourneyCard } from "@/components/app/JourneyCard";
import { WeekEvents } from "@/components/app/WeekEvents";
import { ModuleImage } from "@/components/ModuleImage";
import { Badge } from "@/components/ui/Feedback";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const locale = (await params).locale as Locale;
  const t = await getTranslations({ locale, namespace: "dashboard" });
  return buildMetadata({ locale, path: "/app", title: t("title"), description: t("title"), noIndex: true });
}

const QUICK_ACCESS = ["life", "english", "jobs", "home"] as const;

export default async function DashboardPage({ params }: { params: Promise<{ locale: string }> }) {
  const locale = (await params).locale as Locale;
  setRequestLocale(locale);
  const { user, profile, entitlements } = await requireMember(locale);
  const t = await getTranslations("dashboard");
  const tStatus = await getTranslations("membershipStatus");
  const tStages = await getTranslations("journeyStages");
  const tMod = await getTranslations("modules");

  const stage = profile?.journey_stage ?? "arriving";
  const tasks = await getJourney(user.id, stage);
  const { done, total } = progressOf(tasks);
  const next = nextUp(tasks).map((x) => ({ id: x.id, title: localized(x.title, locale), urgent: x.urgent }));
  const sub = entitlements.subscription;
  const firstName = profile?.full_name?.trim().split(/\s+/)[0] ?? null;

  return (
    <div className="space-y-8">
      <Greeting name={firstName} />

      <JourneyCard
        variant="home"
        stageIndex={JOURNEY_STAGES.indexOf(stage)}
        stageCount={JOURNEY_STAGES.length}
        stageName={tStages(stage)}
        done={done}
        total={total}
        next={next}
      />

      <AskAiCard variant="home" />

      <section aria-labelledby="quick-heading">
        <div className="mb-3 flex items-center justify-between gap-3">
          <h2 id="quick-heading" className="text-xl font-bold">
            {t("quickAccess")}
          </h2>
          <Link href="/app/explore" className="inline-flex min-h-11 items-center text-sm font-semibold text-action underline">
            {t("seeAll")}
          </Link>
        </div>
        <ul className="grid grid-cols-4 gap-2">
          {QUICK_ACCESS.map((key) => (
            <li key={key}>
              <Link
                href={`/app/modules/${key}`}
                className="flex h-full min-h-24 flex-col items-center justify-start gap-2 rounded-lg border border-line bg-surface px-1 py-3 text-center text-xs font-semibold hover:bg-soft"
              >
                <ModuleImage moduleKey={key} className="size-10" />
                {tMod(`${key}.name`)}
              </Link>
            </li>
          ))}
        </ul>
      </section>

      {/* Hidden until there are real events to show. */}
      <WeekEvents events={[]} city={profile?.city ?? null} />

      <section aria-labelledby="membership-heading" className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-line bg-surface p-4">
        <div>
          <h2 id="membership-heading" className="text-sm font-semibold text-muted">
            {t("membership")}
          </h2>
          {sub ? (
            <>
              <p className="text-lg font-bold">{localized(sub.planName, locale)}</p>
              <p className="text-sm text-muted">
                {t("validUntil", { date: new Intl.DateTimeFormat(LOCALES[locale].intl, { dateStyle: "long" }).format(new Date(sub.ends_at)) })}
              </p>
            </>
          ) : (
            <Link href="/app/paywall" className="inline-flex min-h-11 items-center font-semibold text-action underline">
              {t("seePlans")}
            </Link>
          )}
        </div>
        {sub && <Badge tone={sub.status === "active" ? "success" : "accent"}>{tStatus(sub.status)}</Badge>}
      </section>
    </div>
  );
}

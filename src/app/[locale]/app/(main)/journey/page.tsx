import { getTranslations, setRequestLocale } from "next-intl/server";
import { localized, type Locale } from "@/i18n/config";
import { requireMember } from "@/lib/access";
import { getJourney, JOURNEY_GROUPS, progressOf } from "@/lib/journey";
import { JOURNEY_STAGES } from "@/lib/types";
import { buildMetadata } from "@/lib/metadata";
import { AskAiCard } from "@/components/app/AskAiCard";
import { JourneyCard } from "@/components/app/JourneyCard";
import { JourneyTasks } from "@/components/app/JourneyTasks";
import { JourneyMark } from "@/components/ModuleImage";
import { EmptyState } from "@/components/ui/Feedback";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const locale = (await params).locale as Locale;
  const t = await getTranslations({ locale, namespace: "journey" });
  return buildMetadata({ locale, path: "/app/journey", title: t("title"), description: t("subtitle"), noIndex: true });
}

export default async function JourneyPage({ params }: { params: Promise<{ locale: string }> }) {
  const locale = (await params).locale as Locale;
  setRequestLocale(locale);
  const { user, profile } = await requireMember(locale);
  const t = await getTranslations("journey");
  const tStages = await getTranslations("journeyStages");
  const stage = profile?.journey_stage ?? "arriving";
  const current = JOURNEY_STAGES.indexOf(stage);
  const tasks = await getJourney(user.id, stage);
  const { done, total } = progressOf(tasks);

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <JourneyMark className="size-12 shrink-0" />
        <div>
          <h1 className="text-3xl font-extrabold">{t("title")}</h1>
          <p className="mt-1 text-muted">{t("subtitle")}</p>
        </div>
      </div>

      <ol aria-label={t("stagesLabel")} className="grid grid-cols-5 gap-1.5">
        {JOURNEY_STAGES.map((s, i) => (
          <li key={s} aria-current={i === current ? "step" : undefined} className="min-w-0">
            <span
              aria-hidden="true"
              className={`block h-2 rounded-full ${i < current ? "bg-deep" : i === current ? "bg-brand" : "bg-line"}`}
            />
            <span
              className={`mt-1.5 block text-center text-[11px] leading-tight ${i === current ? "font-bold text-ink" : i < current ? "text-ink" : "text-muted"}`}
            >
              {tStages(s)}
            </span>
          </li>
        ))}
      </ol>

      <JourneyCard
        variant="journey"
        stageIndex={current}
        stageCount={JOURNEY_STAGES.length}
        stageName={tStages(stage)}
        done={done}
        total={total}
      />

      {total === 0 ? (
        <EmptyState icon="route" title={t("soonTitle")} text={t("soonText")} />
      ) : (
        <JourneyTasks
          userId={user.id}
          groups={[...JOURNEY_GROUPS]}
          tasks={tasks.map((x) => ({
            id: x.id,
            group: x.group,
            title: localized(x.title, locale),
            meta: localized(x.meta, locale),
            urgent: x.urgent,
            href: x.module ? `/app/modules/${x.module}` : null,
            done: x.done,
          }))}
        />
      )}

      <AskAiCard variant="journey" />
    </div>
  );
}

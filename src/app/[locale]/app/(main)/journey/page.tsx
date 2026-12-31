import { getTranslations, setRequestLocale } from "next-intl/server";
import type { Locale } from "@/i18n/config";
import { requireMember } from "@/lib/access";
import { JOURNEY_STAGES } from "@/lib/types";
import { buildMetadata } from "@/lib/metadata";
import { Icon } from "@/components/icons";
import { JourneyMark } from "@/components/ModuleImage";
import { Badge, EmptyState } from "@/components/ui/Feedback";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const locale = (await params).locale as Locale;
  const t = await getTranslations({ locale, namespace: "journey" });
  return buildMetadata({ locale, path: "/app/journey", title: t("title"), description: t("subtitle"), noIndex: true });
}

export default async function JourneyPage({ params }: { params: Promise<{ locale: string }> }) {
  const locale = (await params).locale as Locale;
  setRequestLocale(locale);
  const { profile } = await requireMember(locale);
  const t = await getTranslations("journey");
  const tStages = await getTranslations("journeyStages");
  const tGoals = await getTranslations("goals");
  const current = profile?.journey_stage ? JOURNEY_STAGES.indexOf(profile.journey_stage) : -1;

  return (
    <div className="space-y-8">
      <div className="flex items-center gap-4">
        <JourneyMark className="size-12 shrink-0" />
        <div>
          <h1 className="text-3xl font-extrabold">{t("title")}</h1>
          <p className="mt-2 text-muted">{t("subtitle")}</p>
        </div>
      </div>

      <ol aria-label={t("stagesLabel")} className="space-y-3">
        {JOURNEY_STAGES.map((stage, i) => (
          <li
            key={stage}
            aria-current={i === current ? "step" : undefined}
            className={`flex items-center gap-4 rounded-lg border p-4 ${i === current ? "border-action bg-soft" : "border-line bg-surface"}`}
          >
            <span className={`flex size-9 shrink-0 items-center justify-center rounded-full font-bold ${i <= current ? "bg-action text-on-action" : "bg-line text-muted"}`}>
              {i < current ? <Icon name="check" className="size-5" /> : i + 1}
            </span>
            <span className="flex-1 font-semibold">{tStages(stage)}</span>
            {i === current && <Badge tone="success">{t("youAreHere")}</Badge>}
          </li>
        ))}
      </ol>

      {profile && profile.goals.length > 0 && (
        <section aria-labelledby="goals-heading">
          <h2 id="goals-heading" className="mb-3 text-xl font-bold">
            {t("goals")}
          </h2>
          <ul className="flex flex-wrap gap-2">
            {profile.goals.map((g) => (
              <li key={g} className="rounded-full bg-soft px-3 py-1.5 text-sm font-semibold text-deep">
                {tGoals.has(g) ? tGoals(g) : g}
              </li>
            ))}
          </ul>
        </section>
      )}

      <EmptyState icon="route" title={t("soonTitle")} text={t("soonText")} />
    </div>
  );
}

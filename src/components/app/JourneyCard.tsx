import { useTranslations } from "next-intl";
import { Badge } from "../ui/Feedback";
import { ButtonLink } from "../ui/Button";
import { ProgressRing } from "./ProgressRing";

export interface NextTask {
  id: string;
  title: string;
  urgent: boolean;
}

/** Dark card with the stage and progress. `home` adds "Next up" and the button, `journey` is the header only. */
export function JourneyCard({
  variant,
  stageIndex,
  stageCount,
  stageName,
  done,
  total,
  next = [],
}: {
  variant: "home" | "journey";
  stageIndex: number;
  stageCount: number;
  stageName: string;
  done: number;
  total: number;
  next?: NextTask[];
}) {
  const t = useTranslations("dashboard");
  const tJ = useTranslations("journey");
  const percent = total === 0 ? 0 : Math.round((done / total) * 100);
  return (
    <section aria-labelledby={`jc-${variant}`} className="space-y-5 rounded-lg bg-deep p-5 text-on-deep">
      <div className="flex items-center justify-between gap-4">
        <div className="min-w-0">
          <p className="text-sm font-semibold text-on-deep-muted">{t("stageOf", { current: stageIndex + 1, total: stageCount })}</p>
          <h2 id={`jc-${variant}`} className="mt-1 text-2xl font-extrabold">
            {stageName}
          </h2>
          {total > 0 && <p className="mt-1 text-sm text-on-deep-muted">{variant === "home" ? t("tasksDoneStage", { done, total }) : tJ("tasksDone", { done, total })}</p>}
        </div>
        {total > 0 && <ProgressRing percent={percent} label={t("progressLabel", { percent })} />}
      </div>

      {variant === "home" && (
        <>
          {total === 0 ? (
            <p className="rounded-md bg-white/10 p-4 text-sm">{t("noTasks")}</p>
          ) : (
            next.length > 0 && (
              <div>
                <h3 className="mb-2 text-sm font-semibold text-on-deep-muted">{t("nextUp")}</h3>
                <ul className="space-y-2">
                  {next.map((n) => (
                    <li key={n.id} className="flex items-center justify-between gap-3 rounded-md bg-white/10 px-4 py-3">
                      <span className="font-semibold">{n.title}</span>
                      {n.urgent && <Badge tone="accent">{t("urgent")}</Badge>}
                    </li>
                  ))}
                </ul>
              </div>
            )
          )}
          <ButtonLink href="/app/journey" variant="onDark" className="w-full">
            {t("openJourney")}
          </ButtonLink>
        </>
      )}
    </section>
  );
}

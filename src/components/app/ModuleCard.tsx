import { useTranslations } from "next-intl";
import type { ModuleKey } from "@/lib/modules";
import { ModuleImage } from "../ModuleImage";
import { Badge } from "../ui/Feedback";
import { Link } from "@/i18n/navigation";

/** locked: the plan does not include the feature. soon: included, content not built yet. */
export function ModuleCard({ moduleKey, state }: { moduleKey: ModuleKey; state: "locked" | "soon" }) {
  const t = useTranslations("modules");
  const tState = useTranslations("moduleState");
  const locked = state === "locked";
  return (
    <li className={`flex flex-col rounded-lg border border-line p-5 ${locked ? "bg-page" : "bg-surface"}`}>
      <div className="mb-3 flex items-start justify-between gap-2">
        <ModuleImage moduleKey={moduleKey} className="size-12" muted={locked} />
        <Badge tone={locked ? "neutral" : "accent"}>{tState(state)}</Badge>
      </div>
      <h3 className="text-lg font-bold">{t(`${moduleKey}.name`)}</h3>
      <p className="mt-1 flex-1 text-sm text-muted">{locked ? tState("lockedText") : t(`${moduleKey}.description`)}</p>
      {locked && (
        <Link href="/app/paywall" className="mt-3 text-sm font-semibold text-action underline">
          {tState("upgrade")}
        </Link>
      )}
    </li>
  );
}

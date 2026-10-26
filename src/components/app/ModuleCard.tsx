import { useTranslations } from "next-intl";
import type { ModuleKey } from "@/lib/modules";
import { Icon, type IconName } from "../icons";
import { Badge } from "../ui/Feedback";
import { Link } from "@/i18n/navigation";

/** locked: the plan does not include the feature. soon: included, content not built yet. */
export function ModuleCard({ moduleKey, icon, state }: { moduleKey: ModuleKey; icon: IconName; state: "locked" | "soon" }) {
  const t = useTranslations("modules");
  const tState = useTranslations("moduleState");
  const locked = state === "locked";
  return (
    <li className={`flex flex-col rounded-lg border border-line p-5 ${locked ? "bg-page" : "bg-surface"}`}>
      <div className="mb-3 flex items-start justify-between gap-2">
        <span className={`flex size-11 items-center justify-center rounded-md ${locked ? "bg-line text-muted" : "bg-soft text-action"}`}>
          <Icon name={locked ? "lock" : icon} />
        </span>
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

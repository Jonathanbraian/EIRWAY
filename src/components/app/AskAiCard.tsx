import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { Icon } from "../icons";
import { ModuleImage } from "../ModuleImage";

export function AskAiCard({ variant }: { variant: "home" | "journey" }) {
  const t = useTranslations(variant === "home" ? "dashboard" : "journey");
  return (
    <Link href="/app/ai" className="flex min-h-16 items-center gap-4 rounded-lg border border-line bg-surface p-4 hover:bg-soft">
      <ModuleImage moduleKey="ai" className="size-12 shrink-0" />
      <span className="min-w-0 flex-1">
        <span className="block font-bold">{variant === "home" ? t("askAi") : t("askAiTitle")}</span>
        <span className="block text-sm text-muted">{variant === "home" ? t("askAiText") : t("askAiSub")}</span>
      </span>
      <Icon name="arrow" className="size-5 shrink-0 text-action rtl:-scale-x-100" />
    </Link>
  );
}

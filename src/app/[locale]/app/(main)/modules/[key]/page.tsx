import { notFound } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import type { Locale } from "@/i18n/config";
import { requireMember } from "@/lib/access";
import { hasFeatureIn } from "@/lib/membership";
import { MODULES } from "@/lib/modules";
import { ModuleImage } from "@/components/ModuleImage";
import { ButtonLink } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Feedback";

export default async function ModulePage({ params }: { params: Promise<{ locale: string; key: string }> }) {
  const { locale: raw, key } = await params;
  const locale = raw as Locale;
  setRequestLocale(locale);
  const mod = MODULES.find((m) => m.key === key);
  if (!mod) notFound();
  const { entitlements } = await requireMember(locale);
  const t = await getTranslations("modules");
  const tState = await getTranslations("moduleState");
  const unlocked = hasFeatureIn(entitlements, mod.feature);
  return (
    <div className="space-y-6">
      <ModuleImage moduleKey={mod.key} className="size-16" />
      <div className="space-y-2">
        <h1 className="text-3xl font-extrabold">{t(`${mod.key}.name`)}</h1>
        <Badge tone={unlocked ? "accent" : "neutral"}>{tState(unlocked ? "soon" : "premium")}</Badge>
        <p className="text-muted">{t(`${mod.key}.long`)}</p>
      </div>
      {unlocked ? <p>{tState("soonText")}</p> : <ButtonLink href="/app/paywall">{tState("upgrade")}</ButtonLink>}
      <ButtonLink href="/app/explore" variant="secondary">
        {tState("back")}
      </ButtonLink>
    </div>
  );
}

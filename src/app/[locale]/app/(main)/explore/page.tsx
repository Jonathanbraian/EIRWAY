import { getTranslations, setRequestLocale } from "next-intl/server";
import type { Locale } from "@/i18n/config";
import { requireMember } from "@/lib/access";
import { hasFeatureIn } from "@/lib/membership";
import { MODULES } from "@/lib/modules";
import { buildMetadata } from "@/lib/metadata";
import { ModuleCard } from "@/components/app/ModuleCard";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const locale = (await params).locale as Locale;
  const t = await getTranslations({ locale, namespace: "explore" });
  return buildMetadata({ locale, path: "/app/explore", title: t("title"), description: t("subtitle"), noIndex: true });
}

export default async function ExplorePage({ params }: { params: Promise<{ locale: string }> }) {
  const locale = (await params).locale as Locale;
  setRequestLocale(locale);
  const { entitlements } = await requireMember(locale);
  const t = await getTranslations("explore");
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-extrabold">{t("title")}</h1>
        <p className="mt-2 text-muted">{t("subtitle")}</p>
      </div>
      <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {MODULES.map((m) => (
          <ModuleCard key={m.key} moduleKey={m.key} icon={m.icon} state={hasFeatureIn(entitlements, m.feature) ? "soon" : "locked"} />
        ))}
      </ul>
    </div>
  );
}

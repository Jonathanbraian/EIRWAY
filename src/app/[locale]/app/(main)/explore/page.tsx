import { getTranslations, setRequestLocale } from "next-intl/server";
import type { Locale } from "@/i18n/config";
import { requireMember } from "@/lib/access";
import { hasFeatureIn } from "@/lib/membership";
import { BUILT_MODULES, MODULES } from "@/lib/modules";
import { buildMetadata } from "@/lib/metadata";
import { ExploreGrid, type ExploreModule } from "@/components/app/ExploreGrid";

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
  const tMod = await getTranslations("modules");

  const modules: ExploreModule[] = [
    { key: "journey", name: t("journeyName"), description: t("journeyText"), state: "included", href: "/app/journey" },
    ...MODULES.map((m) => ({
      key: m.key,
      name: tMod(`${m.key}.name`),
      description: tMod(`${m.key}.description`),
      // Included in the plan but not built yet = "Coming soon"; not in the plan = "Premium".
      state: !hasFeatureIn(entitlements, m.feature) ? ("premium" as const) : BUILT_MODULES.includes(m.key) ? ("included" as const) : ("soon" as const),
      href: "href" in m ? m.href : `/app/modules/${m.key}`,
    })),
  ];

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-3xl font-extrabold">{t("title")}</h1>
        <p className="mt-1 text-muted">{t("subtitle")}</p>
      </div>
      <ExploreGrid modules={modules} />
      {/* "Popular guides" stays hidden until there are real guides. */}
    </div>
  );
}

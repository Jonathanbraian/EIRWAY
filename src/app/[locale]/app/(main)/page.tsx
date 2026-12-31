import { getTranslations, setRequestLocale } from "next-intl/server";
import type { Locale } from "@/i18n/config";
import { LOCALES } from "@/i18n/config";
import { requireMember } from "@/lib/access";
import { hasFeatureIn } from "@/lib/membership";
import { MODULES } from "@/lib/modules";
import { localized } from "@/i18n/config";
import { buildMetadata } from "@/lib/metadata";
import { ModuleCard } from "@/components/app/ModuleCard";
import { JourneyMark } from "@/components/ModuleImage";
import { Badge } from "@/components/ui/Feedback";
import { Link } from "@/i18n/navigation";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const locale = (await params).locale as Locale;
  const t = await getTranslations({ locale, namespace: "dashboard" });
  return buildMetadata({ locale, path: "/app", title: t("title"), description: t("title"), noIndex: true });
}

export default async function DashboardPage({ params }: { params: Promise<{ locale: string }> }) {
  const locale = (await params).locale as Locale;
  setRequestLocale(locale);
  const { profile, entitlements } = await requireMember(locale);
  const t = await getTranslations("dashboard");
  const tStatus = await getTranslations("membershipStatus");
  const sub = entitlements.subscription!;
  const firstName = profile?.full_name?.split(" ")[0];
  const endDate = new Intl.DateTimeFormat(LOCALES[locale].intl, { dateStyle: "long" }).format(new Date(sub.ends_at));

  return (
    <div className="space-y-8">
      <div className="flex items-center gap-4">
        <JourneyMark className="size-12 shrink-0" />
        <div>
        <h1 className="text-3xl font-extrabold">{firstName ? t("welcomeName", { name: firstName }) : t("welcome")}</h1>
        <p className="mt-2 text-muted">{t("subtitle")}</p>
        </div>
      </div>

      <section aria-labelledby="membership-heading" className="flex flex-wrap items-center justify-between gap-4 rounded-lg bg-deep p-5 text-on-deep">
        <div>
          <h2 id="membership-heading" className="text-sm font-semibold text-on-deep-muted">
            {t("membership")}
          </h2>
          <p className="mt-1 text-xl font-bold">{localized(sub.planName, locale)}</p>
          <p className="text-sm text-on-deep-muted">{t("validUntil", { date: endDate })}</p>
        </div>
        <Badge tone={sub.status === "active" ? "success" : "accent"}>{tStatus(sub.status)}</Badge>
      </section>

      <section aria-labelledby="modules-heading">
        <div className="mb-4 flex items-center justify-between gap-3">
          <h2 id="modules-heading" className="text-xl font-bold">
            {t("modules")}
          </h2>
          <Link href="/app/explore" className="text-sm font-semibold text-action underline">
            {t("seeAll")}
          </Link>
        </div>
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {MODULES.map((m) => (
            <ModuleCard key={m.key} moduleKey={m.key} state={hasFeatureIn(entitlements, m.feature) ? "soon" : "locked"} />
          ))}
        </ul>
      </section>
    </div>
  );
}

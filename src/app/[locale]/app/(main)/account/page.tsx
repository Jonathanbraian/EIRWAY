import { getTranslations, setRequestLocale } from "next-intl/server";
import { LOCALES, localized, type Locale } from "@/i18n/config";
import { requireUser } from "@/lib/access";
import { getEntitlements } from "@/lib/membership";
import { buildMetadata } from "@/lib/metadata";
import pkg from "../../../../../../package.json";
import { NexyssCredit } from "@/components/NexyssCredit";
import { SocialLinks } from "@/components/SocialLinks";
import { ConsentForm, LanguageForm, ProfileForm, SignOutButton } from "@/components/app/AccountForms";
import { ButtonLink } from "@/components/ui/Button";
import { Alert, Badge } from "@/components/ui/Feedback";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const locale = (await params).locale as Locale;
  const t = await getTranslations({ locale, namespace: "account" });
  return buildMetadata({ locale, path: "/app/account", title: t("title"), description: t("title"), noIndex: true });
}

function Card({ id, title, children }: { id: string; title: string; children: React.ReactNode }) {
  return (
    <section aria-labelledby={id} className="rounded-lg border border-line bg-surface p-5 sm:p-6">
      <h2 id={id} className="mb-4 text-xl font-bold">
        {title}
      </h2>
      {children}
    </section>
  );
}

export default async function AccountPage({ params }: { params: Promise<{ locale: string }> }) {
  const locale = (await params).locale as Locale;
  setRequestLocale(locale);
  const { user, profile } = await requireUser(locale);
  const entitlements = await getEntitlements(user.id);
  const t = await getTranslations("account");
  const tStatus = await getTranslations("membershipStatus");
  const sub = entitlements.subscription;
  const fmt = new Intl.DateTimeFormat(LOCALES[locale].intl, { dateStyle: "long" });

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div>
        <h1 className="text-3xl font-extrabold">{t("title")}</h1>
        <p className="mt-1 text-muted">{user.email}</p>
      </div>

      <Card id="acc-membership" title={t("membership.title")}>
        {sub ? (
          <div className="space-y-3">
            <div className="flex flex-wrap items-center gap-3">
              <span className="text-lg font-bold">{localized(sub.planName, locale)}</span>
              <Badge tone={sub.status === "active" ? "success" : "accent"}>{tStatus(sub.status)}</Badge>
            </div>
            <p className="text-muted">{t("membership.validUntil", { date: fmt.format(new Date(sub.ends_at)) })}</p>
            <ButtonLink href="/app/paywall" variant="secondary">
              {t("membership.change")}
            </ButtonLink>
          </div>
        ) : (
          <div className="space-y-3">
            <Alert tone="info">{t("membership.none")}</Alert>
            <ButtonLink href="/app/paywall">{t("membership.choose")}</ButtonLink>
          </div>
        )}
      </Card>

      {profile ? (
        <>
          <Card id="acc-profile" title={t("profile.title")}>
            <ProfileForm profile={profile} />
          </Card>
          <Card id="acc-language" title={t("language.title")}>
            <LanguageForm profile={profile} />
          </Card>
          <Card id="acc-consents" title={t("consents.title")}>
            <ConsentForm profile={profile} />
          </Card>
        </>
      ) : (
        <Alert tone="error">{t("profileMissing")}</Alert>
      )}

      <div>
        <SignOutButton />
      </div>

      <footer className="space-y-1 pt-4 text-center text-[13px] text-muted">
        <p translate="no">EIRWAY v{pkg.version}</p>
        <NexyssCredit tone="light" />
        <SocialLinks tone="light" className="justify-center pt-3" />
      </footer>
    </div>
  );
}

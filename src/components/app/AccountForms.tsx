"use client";

import { useMemo, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { usePathname, useRouter } from "@/i18n/navigation";
import { LOCALES, locales, type Locale } from "@/i18n/config";
import { useCountryOptions } from "@/lib/use-country-options";
import { createClient } from "@/lib/supabase/client";
import { JOURNEY_STAGES, USER_TYPES, type Profile } from "@/lib/types";
import { Button } from "../ui/Button";
import { Alert } from "../ui/Feedback";
import { Checkbox, Field, Input, Select } from "../ui/Field";

type Saved = "idle" | "saving" | "saved" | "error";

function useSave(userId: string) {
  const supabase = useMemo(() => createClient(), []);
  const [state, setState] = useState<Saved>("idle");
  async function save(values: Record<string, unknown>) {
    setState("saving");
    const { error } = await supabase.from("profiles").update(values).eq("id", userId);
    setState(error ? "error" : "saved");
    return !error;
  }
  return { state, save };
}

function SaveStatus({ state }: { state: Saved }) {
  const t = useTranslations("account");
  if (state === "saved") return <Alert tone="success">{t("saved")}</Alert>;
  if (state === "error") return <Alert tone="error">{t("saveError")}</Alert>;
  return null;
}

export function ProfileForm({ profile }: { profile: Profile }) {
  const t = useTranslations("account");
  const tTypes = useTranslations("userTypes");
  const tStages = useTranslations("journeyStages");
  const locale = useLocale() as Locale;
  const { state, save } = useSave(profile.id);
  const countries = useCountryOptions(locale);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const get = (k: string) => String(f.get(k) ?? "").trim();
    await save({
      full_name: get("full_name") || null,
      country_of_origin: get("country") || null,
      city: get("city") || null,
      user_type: get("user_type") || null,
      journey_stage: get("journey_stage") || null,
    });
  }

  return (
    <form onSubmit={onSubmit} className="space-y-4" aria-label={t("profile.title")}>
      <Field id="acc-name" label={t("profile.fullName")}>
        <Input id="acc-name" name="full_name" defaultValue={profile.full_name ?? ""} autoComplete="name" maxLength={120} />
      </Field>
      <Field id="acc-country" label={t("profile.country")}>
        <Select key={countries.length} id="acc-country" name="country" defaultValue={profile.country_of_origin ?? ""}>
          <option value="">{t("profile.choose")}</option>
          {countries.map((c) => (
            <option key={c.code} value={c.code}>
              {c.name}
            </option>
          ))}
        </Select>
      </Field>
      <Field id="acc-city" label={t("profile.city")}>
        <Input id="acc-city" name="city" defaultValue={profile.city ?? ""} maxLength={80} autoComplete="address-level2" />
      </Field>
      <Field id="acc-type" label={t("profile.userType")}>
        <Select id="acc-type" name="user_type" defaultValue={profile.user_type ?? ""}>
          <option value="">{t("profile.choose")}</option>
          {USER_TYPES.map((v) => (
            <option key={v} value={v}>
              {tTypes(v)}
            </option>
          ))}
        </Select>
      </Field>
      <Field id="acc-stage" label={t("profile.journeyStage")}>
        <Select id="acc-stage" name="journey_stage" defaultValue={profile.journey_stage ?? ""}>
          <option value="">{t("profile.choose")}</option>
          {JOURNEY_STAGES.map((v) => (
            <option key={v} value={v}>
              {tStages(v)}
            </option>
          ))}
        </Select>
      </Field>
      <SaveStatus state={state} />
      <Button type="submit" loading={state === "saving"}>
        {t("save")}
      </Button>
    </form>
  );
}

export function LanguageForm({ profile }: { profile: Profile }) {
  const t = useTranslations("account");
  const locale = useLocale() as Locale;
  const router = useRouter();
  const pathname = usePathname();
  const { state, save } = useSave(profile.id);

  async function onChange(next: Locale) {
    const ok = await save({ locale: next });
    if (ok) router.replace(pathname, { locale: next });
  }

  return (
    <div className="space-y-3">
      <Field id="acc-locale" label={t("language.label")} hint={t("language.hint")}>
        <Select id="acc-locale" value={locale} onChange={(e) => onChange(e.target.value as Locale)}>
          {locales.map((l) => (
            <option key={l} value={l} lang={LOCALES[l].hreflang}>
              {LOCALES[l].label}
            </option>
          ))}
        </Select>
      </Field>
      {state === "error" && <SaveStatus state={state} />}
    </div>
  );
}

export function ConsentForm({ profile }: { profile: Profile }) {
  const t = useTranslations("account");
  const { state, save } = useSave(profile.id);
  const [checked, setChecked] = useState(profile.marketing_consent);

  async function onToggle(next: boolean) {
    setChecked(next);
    const ok = await save({ marketing_consent: next, marketing_consent_at: next ? new Date().toISOString() : null });
    if (!ok) setChecked(!next);
  }

  return (
    <div className="space-y-3">
      <Checkbox id="acc-marketing" checked={checked} onChange={(e) => onToggle(e.target.checked)} disabled={state === "saving"}>
        {t("consents.marketing")}
      </Checkbox>
      <SaveStatus state={state} />
    </div>
  );
}

export function SignOutButton() {
  const t = useTranslations("account");
  const router = useRouter();
  const supabase = useMemo(() => createClient(), []);
  const [loading, setLoading] = useState(false);
  return (
    <Button
      variant="secondary"
      loading={loading}
      onClick={async () => {
        setLoading(true);
        await supabase.auth.signOut();
        router.replace("/app/welcome");
        router.refresh();
      }}
    >
      {t("signOut")}
    </Button>
  );
}

"use client";

import { useEffect, useRef, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { LOCALES, locales, type Locale } from "@/i18n/config";
import { useCountryOptions } from "@/lib/use-country-options";
import { JOURNEY_STAGES, USER_TYPES } from "@/lib/types";
import { readUtm } from "@/lib/utm";
import { Button } from "../ui/Button";
import { Alert } from "../ui/Feedback";
import { Checkbox, Field, Input, Select } from "../ui/Field";

type Status = "idle" | "submitting" | "success" | "error";
const EMAIL_RE = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;

export function LeadForm({ source, idPrefix = "lead" }: { source: string; idPrefix?: string }) {
  const t = useTranslations("leadForm");
  const tTypes = useTranslations("userTypes");
  const tStages = useTranslations("journeyStages");
  const locale = useLocale() as Locale;
  const [status, setStatus] = useState<Status>("idle");
  const [serverError, setServerError] = useState<"rate_limited" | "unavailable" | null>(null);
  const [errors, setErrors] = useState<{ name?: string; email?: string }>({});
  const startedAt = useRef(0);
  useEffect(() => {
    startedAt.current = Date.now();
  }, []);
  const countries = useCountryOptions(locale);

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const get = (k: string) => String(form.get(k) ?? "").trim();

    const next: typeof errors = {};
    if (!get("name")) next.name = t("errors.name");
    if (!EMAIL_RE.test(get("email"))) next.email = t("errors.email");
    setErrors(next);
    if (Object.keys(next).length > 0) return;

    setStatus("submitting");
    setServerError(null);
    const utm = readUtm();
    try {
      const res = await fetch("/api/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: get("name"),
          email: get("email"),
          country: get("country") || undefined,
          preferred_locale: get("preferred_locale") || locale,
          user_type: get("user_type") || undefined,
          journey_stage: get("journey_stage") || undefined,
          marketing_consent: form.get("marketing_consent") === "on",
          source,
          ...utm,
          website: get("website"),
          elapsed_ms: Date.now() - startedAt.current,
        }),
      });
      if (res.ok) {
        setStatus("success");
        return;
      }
      setServerError(res.status === 429 ? "rate_limited" : "unavailable");
      setStatus("error");
    } catch {
      setServerError("unavailable");
      setStatus("error");
    }
  }

  if (status === "success") {
    return (
      <Alert tone="success">
        <p className="font-semibold">{t("successTitle")}</p>
        <p>{t("successText")}</p>
      </Alert>
    );
  }

  const id = (name: string) => `${idPrefix}-${name}`;
  return (
    <form onSubmit={onSubmit} noValidate className="space-y-4" aria-label={t("formLabel")}>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field id={id("name")} label={t("name")} error={errors.name}>
          <Input id={id("name")} name="name" autoComplete="name" required maxLength={120} error={errors.name} />
        </Field>
        <Field id={id("email")} label={t("email")} error={errors.email}>
          <Input id={id("email")} name="email" type="email" autoComplete="email" required maxLength={254} error={errors.email} />
        </Field>
        <Field id={id("country")} label={t("country")}>
          <Select id={id("country")} name="country" defaultValue="" autoComplete="country">
            <option value="">{t("choose")}</option>
            {countries.map((c) => (
              <option key={c.code} value={c.code}>
                {c.name}
              </option>
            ))}
          </Select>
        </Field>
        <Field id={id("preferred_locale")} label={t("language")}>
          <Select id={id("preferred_locale")} name="preferred_locale" defaultValue={locale}>
            {locales.map((l) => (
              <option key={l} value={l} lang={LOCALES[l].hreflang}>
                {LOCALES[l].label}
              </option>
            ))}
          </Select>
        </Field>
        <Field id={id("user_type")} label={t("userType")}>
          <Select id={id("user_type")} name="user_type" defaultValue="">
            <option value="">{t("choose")}</option>
            {USER_TYPES.map((v) => (
              <option key={v} value={v}>
                {tTypes(v)}
              </option>
            ))}
          </Select>
        </Field>
        <Field id={id("journey_stage")} label={t("journeyStage")}>
          <Select id={id("journey_stage")} name="journey_stage" defaultValue="">
            <option value="">{t("choose")}</option>
            {JOURNEY_STAGES.map((v) => (
              <option key={v} value={v}>
                {tStages(v)}
              </option>
            ))}
          </Select>
        </Field>
      </div>

      {/* Honeypot: hidden from people and assistive tech, bots tend to fill it. */}
      <div className="hp-field" aria-hidden="true">
        <label htmlFor={id("website")}>{t("honeypot")}</label>
        <input id={id("website")} name="website" type="text" tabIndex={-1} autoComplete="off" />
      </div>

      <Checkbox id={id("marketing")} name="marketing_consent">
        {t("marketingConsent")}
      </Checkbox>
      <p className="text-sm text-muted">
        {t.rich("privacyNote", {
          privacy: (chunks) => (
            <Link href="/legal/privacy" className="font-medium text-action underline">
              {chunks}
            </Link>
          ),
        })}
      </p>

      {status === "error" && <Alert tone="error">{serverError === "rate_limited" ? t("errors.rateLimited") : t("errors.unavailable")}</Alert>}

      <Button type="submit" loading={status === "submitting"} className="w-full sm:w-auto">
        {status === "submitting" ? t("submitting") : t("submit")}
      </Button>
    </form>
  );
}

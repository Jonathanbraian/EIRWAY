"use client";

import { useEffect, useRef, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import type { Locale } from "@/i18n/config";
import { useCountryOptions } from "@/lib/use-country-options";
import { USER_TYPES } from "@/lib/types";
import { Button } from "../ui/Button";
import { Alert } from "../ui/Feedback";
import { Checkbox, Field, Input, Select } from "../ui/Field";
import { StarRating } from "./StarRating";

type Status = "idle" | "submitting" | "success" | "error";
const EMAIL_RE = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;

export function FeedbackForm() {
  const t = useTranslations("feedback");
  const tTypes = useTranslations("userTypes");
  const locale = useLocale() as Locale;
  const countries = useCountryOptions(locale);
  const [status, setStatus] = useState<Status>("idle");
  const [serverError, setServerError] = useState<"rate_limited" | "unavailable" | null>(null);
  const [rating, setRating] = useState(0);
  const [errors, setErrors] = useState<{ name?: string; rating?: string; message?: string; email?: string }>({});
  const startedAt = useRef(0);
  useEffect(() => {
    startedAt.current = Date.now();
  }, []);

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const get = (k: string) => String(form.get(k) ?? "").trim();

    const next: typeof errors = {};
    if (!get("first_name")) next.name = t("errors.name");
    if (rating < 1) next.rating = t("errors.rating");
    if (get("message").length < 10) next.message = t("errors.message");
    if (get("email") && !EMAIL_RE.test(get("email"))) next.email = t("errors.email");
    setErrors(next);
    if (Object.keys(next).length > 0) return;

    setStatus("submitting");
    setServerError(null);
    try {
      const res = await fetch("/api/feedback", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          first_name: get("first_name"),
          country: get("country") || undefined,
          user_type: get("user_type") || undefined,
          rating,
          message: get("message"),
          email: get("email") || undefined,
          locale,
          publish_consent: form.get("publish_consent") === "on",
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

  return (
    <form onSubmit={onSubmit} noValidate className="space-y-4" aria-label={t("formLabel")}>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field id="fb-name" label={t("firstName")} error={errors.name}>
          <Input id="fb-name" name="first_name" autoComplete="given-name" required maxLength={60} error={errors.name} />
        </Field>
        <Field id="fb-country" label={t("country")}>
          <Select key={countries.length} id="fb-country" name="country" defaultValue="" autoComplete="country">
            <option value="">{t("choose")}</option>
            {countries.map((c) => (
              <option key={c.code} value={c.code}>
                {c.name}
              </option>
            ))}
          </Select>
        </Field>
      </div>
      <Field id="fb-type" label={t("userType")}>
        <Select id="fb-type" name="user_type" defaultValue="">
          <option value="">{t("choose")}</option>
          {USER_TYPES.map((v) => (
            <option key={v} value={v}>
              {tTypes(v)}
            </option>
          ))}
        </Select>
      </Field>
      <div>
        <StarRating name="rating" value={rating} onChange={setRating} error={!!errors.rating} />
        {errors.rating && <p className="mt-1 text-sm font-medium text-danger">{errors.rating}</p>}
      </div>
      <Field id="fb-message" label={t("message")} hint={t("messageHint")} error={errors.message}>
        <textarea
          id="fb-message"
          name="message"
          rows={4}
          required
          minLength={10}
          maxLength={1000}
          aria-invalid={!!errors.message}
          aria-describedby={errors.message ? "fb-message-error" : "fb-message-hint"}
          className="min-h-28 w-full rounded-md border border-line bg-surface px-3 py-2 text-base text-ink focus-visible:border-action"
        />
      </Field>
      <Field id="fb-email" label={t("email")} hint={t("emailHint")} error={errors.email}>
        <Input id="fb-email" name="email" type="email" autoComplete="email" maxLength={254} hint={t("emailHint")} error={errors.email} />
      </Field>

      <div className="hp-field" aria-hidden="true">
        <label htmlFor="fb-website">{t("honeypot")}</label>
        <input id="fb-website" name="website" type="text" tabIndex={-1} autoComplete="off" />
      </div>

      <Checkbox id="fb-consent" name="publish_consent">
        {t("consent")}
      </Checkbox>

      {status === "error" && <Alert tone="error">{serverError === "rate_limited" ? t("errors.rateLimited") : t("errors.unavailable")}</Alert>}

      <Button type="submit" loading={status === "submitting"} className="w-full sm:w-auto">
        {status === "submitting" ? t("submitting") : t("submit")}
      </Button>
    </form>
  );
}

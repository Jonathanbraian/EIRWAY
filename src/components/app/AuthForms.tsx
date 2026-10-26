"use client";

import { useMemo, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { Link, useRouter } from "@/i18n/navigation";
import { createClient } from "@/lib/supabase/client";
import { authErrorKey, type AuthErrorKey } from "@/lib/auth-errors";
import { Button } from "../ui/Button";
import { Alert } from "../ui/Feedback";
import { Checkbox, Field, Input } from "../ui/Field";

const EMAIL_RE = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;

function useSupabase() {
  return useMemo(() => createClient(), []);
}

function callbackUrl(locale: string, next: string) {
  return `${window.location.origin}/auth/callback?next=${encodeURIComponent(`/${locale}${next}`)}`;
}

function ResendButton({ email }: { email: string }) {
  const t = useTranslations("auth");
  const locale = useLocale();
  const supabase = useSupabase();
  const [state, setState] = useState<"idle" | "sending" | "sent" | "error">("idle");
  async function resend() {
    setState("sending");
    const { error } = await supabase.auth.resend({
      type: "signup",
      email,
      options: { emailRedirectTo: callbackUrl(locale, "/app") },
    });
    setState(error ? "error" : "sent");
  }
  if (state === "sent") return <Alert tone="success">{t("verify.resent")}</Alert>;
  return (
    <div className="space-y-2">
      {state === "error" && <Alert tone="error">{t("errors.generic")}</Alert>}
      <Button type="button" variant="secondary" loading={state === "sending"} onClick={resend}>
        {t("verify.resend")}
      </Button>
    </div>
  );
}

export function LoginForm({ linkError }: { linkError: boolean }) {
  const t = useTranslations("auth");
  const router = useRouter();
  const supabase = useSupabase();
  const [error, setError] = useState<AuthErrorKey | null>(null);
  const [loading, setLoading] = useState(false);
  const [email, setEmail] = useState("");

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    const em = String(form.get("email") ?? "").trim();
    setEmail(em);
    setLoading(true);
    setError(null);
    const { error } = await supabase.auth.signInWithPassword({ email: em, password: String(form.get("password") ?? "") });
    if (error) {
      setError(authErrorKey(error));
      setLoading(false);
      return;
    }
    router.replace("/app");
    router.refresh();
  }

  return (
    <form onSubmit={onSubmit} className="space-y-4" aria-label={t("login.title")}>
      {linkError && <Alert tone="error">{t("errors.invalidLink")}</Alert>}
      {error && <Alert tone="error">{t(`errors.${error}`)}</Alert>}
      {error === "emailNotConfirmed" && email && <ResendButton email={email} />}
      <Field id="login-email" label={t("email")}>
        <Input id="login-email" name="email" type="email" autoComplete="email" required />
      </Field>
      <Field id="login-password" label={t("password")}>
        <Input id="login-password" name="password" type="password" autoComplete="current-password" required />
      </Field>
      <Button type="submit" loading={loading} className="w-full">
        {t("login.submit")}
      </Button>
      <p className="text-center text-sm">
        <Link href="/app/forgot-password" className="font-medium text-action underline">
          {t("login.forgot")}
        </Link>
      </p>
      <p className="text-center text-sm text-muted">
        {t("login.noAccount")}{" "}
        <Link href="/app/register" className="font-semibold text-action underline">
          {t("login.createAccount")}
        </Link>
      </p>
    </form>
  );
}

export function RegisterForm() {
  const t = useTranslations("auth");
  const locale = useLocale();
  const router = useRouter();
  const supabase = useSupabase();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<AuthErrorKey | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [sentTo, setSentTo] = useState<string | null>(null);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    const fullName = String(form.get("full_name") ?? "").trim();
    const email = String(form.get("email") ?? "").trim();
    const password = String(form.get("password") ?? "");

    const errs: Record<string, string> = {};
    if (!fullName) errs.name = t("errors.name");
    if (!EMAIL_RE.test(email)) errs.email = t("errors.email");
    if (password.length < 8) errs.password = t("errors.passwordShort");
    if (form.get("terms") !== "on") errs.terms = t("errors.terms");
    setFieldErrors(errs);
    if (Object.keys(errs).length > 0) return;

    setLoading(true);
    setError(null);
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        emailRedirectTo: callbackUrl(locale, "/app"),
        data: {
          full_name: fullName,
          locale,
          marketing_consent: form.get("marketing") === "on",
          terms_accepted: true,
        },
      },
    });
    if (error) {
      setError(authErrorKey(error));
      setLoading(false);
      return;
    }
    if (data.session) {
      router.replace("/app");
      router.refresh();
      return;
    }
    setSentTo(email);
    setLoading(false);
  }

  if (sentTo) {
    return (
      <div className="space-y-4">
        <Alert tone="success">
          <p className="font-semibold">{t("verify.title")}</p>
          <p>{t("verify.text", { email: sentTo })}</p>
        </Alert>
        <ResendButton email={sentTo} />
        <p className="text-center text-sm">
          <Link href="/app/login" className="font-semibold text-action underline">
            {t("verify.toLogin")}
          </Link>
        </p>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} noValidate className="space-y-4" aria-label={t("register.title")}>
      {error && <Alert tone="error">{t(`errors.${error}`)}</Alert>}
      <Field id="reg-name" label={t("fullName")} error={fieldErrors.name}>
        <Input id="reg-name" name="full_name" autoComplete="name" required error={fieldErrors.name} />
      </Field>
      <Field id="reg-email" label={t("email")} error={fieldErrors.email}>
        <Input id="reg-email" name="email" type="email" autoComplete="email" required error={fieldErrors.email} />
      </Field>
      <Field id="reg-password" label={t("password")} hint={t("passwordHint")} error={fieldErrors.password}>
        <Input
          id="reg-password"
          name="password"
          type="password"
          autoComplete="new-password"
          required
          minLength={8}
          hint={t("passwordHint")}
          error={fieldErrors.password}
        />
      </Field>
      <div className="space-y-1">
        <Checkbox id="reg-terms" name="terms">
          {t.rich("register.terms", {
            terms: (c) => (
              <Link href="/legal/terms" className="font-medium text-action underline">
                {c}
              </Link>
            ),
            privacy: (c) => (
              <Link href="/legal/privacy" className="font-medium text-action underline">
                {c}
              </Link>
            ),
          })}
        </Checkbox>
        {fieldErrors.terms && <p className="text-sm font-medium text-danger">{fieldErrors.terms}</p>}
      </div>
      <Checkbox id="reg-marketing" name="marketing">
        {t("register.marketing")}
      </Checkbox>
      <Button type="submit" loading={loading} className="w-full">
        {t("register.submit")}
      </Button>
      <p className="text-center text-sm text-muted">
        {t("register.haveAccount")}{" "}
        <Link href="/app/login" className="font-semibold text-action underline">
          {t("register.login")}
        </Link>
      </p>
    </form>
  );
}

export function ForgotPasswordForm() {
  const t = useTranslations("auth");
  const locale = useLocale();
  const supabase = useSupabase();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<AuthErrorKey | null>(null);
  const [emailError, setEmailError] = useState<string | undefined>();
  const [done, setDone] = useState(false);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const email = String(new FormData(e.currentTarget).get("email") ?? "").trim();
    if (!EMAIL_RE.test(email)) {
      setEmailError(t("errors.email"));
      return;
    }
    setEmailError(undefined);
    setLoading(true);
    setError(null);
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: callbackUrl(locale, "/app/reset-password"),
    });
    setLoading(false);
    if (error && authErrorKey(error) === "rateLimited") {
      setError("rateLimited");
      return;
    }
    // Same answer whether or not the account exists.
    setDone(true);
  }

  if (done) return <Alert tone="success">{t("forgot.sent")}</Alert>;
  return (
    <form onSubmit={onSubmit} noValidate className="space-y-4" aria-label={t("forgot.title")}>
      {error && <Alert tone="error">{t(`errors.${error}`)}</Alert>}
      <Field id="forgot-email" label={t("email")} error={emailError}>
        <Input id="forgot-email" name="email" type="email" autoComplete="email" required error={emailError} />
      </Field>
      <Button type="submit" loading={loading} className="w-full">
        {t("forgot.submit")}
      </Button>
      <p className="text-center text-sm">
        <Link href="/app/login" className="font-semibold text-action underline">
          {t("verify.toLogin")}
        </Link>
      </p>
    </form>
  );
}

export function ResetPasswordForm() {
  const t = useTranslations("auth");
  const router = useRouter();
  const supabase = useSupabase();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<AuthErrorKey | null>(null);
  const [pwError, setPwError] = useState<string | undefined>();

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const password = String(new FormData(e.currentTarget).get("password") ?? "");
    if (password.length < 8) {
      setPwError(t("errors.passwordShort"));
      return;
    }
    setPwError(undefined);
    setLoading(true);
    setError(null);
    const { error } = await supabase.auth.updateUser({ password });
    if (error) {
      setError(authErrorKey(error));
      setLoading(false);
      return;
    }
    router.replace("/app");
    router.refresh();
  }

  return (
    <form onSubmit={onSubmit} noValidate className="space-y-4" aria-label={t("reset.title")}>
      {error && <Alert tone="error">{t(`errors.${error}`)}</Alert>}
      <Field id="reset-password" label={t("reset.newPassword")} hint={t("passwordHint")} error={pwError}>
        <Input id="reset-password" name="password" type="password" autoComplete="new-password" required minLength={8} hint={t("passwordHint")} error={pwError} />
      </Field>
      <Button type="submit" loading={loading} className="w-full">
        {t("reset.submit")}
      </Button>
    </form>
  );
}

"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { usePathname, useRouter } from "@/i18n/navigation";
import { LOCALES, locales, type Locale } from "@/i18n/config";
import { createClient } from "@/lib/supabase/client";
import { GOALS, JOURNEY_STAGES, USER_TYPES, type JourneyStage, type UserType } from "@/lib/types";
import { Icon } from "../icons";
import { Button } from "../ui/Button";
import { Alert } from "../ui/Feedback";
import { Field, Input } from "../ui/Field";

const STEPS = ["language", "userType", "journeyStage", "goals", "city"] as const;
const CITY_SUGGESTIONS = ["Dublin", "Cork", "Galway", "Limerick", "Waterford", "Kilkenny", "Belfast"];

function Choice({ selected, onClick, children, multi = false }: { selected: boolean; onClick: () => void; children: React.ReactNode; multi?: boolean }) {
  return (
    <button
      type="button"
      role={multi ? "checkbox" : "radio"}
      aria-checked={selected}
      onClick={onClick}
      className={`flex min-h-14 w-full items-center justify-between gap-3 rounded-md border-2 px-4 py-2 text-start font-semibold ${
        selected ? "border-action bg-soft" : "border-line bg-surface hover:bg-soft"
      }`}
    >
      <span>{children}</span>
      {selected && <Icon name="check" className="size-6 shrink-0 text-action" />}
    </button>
  );
}

export function OnboardingWizard({
  userId,
  initial,
}: {
  userId: string;
  initial: { userType: UserType | null; journeyStage: JourneyStage | null; goals: string[]; city: string };
}) {
  const t = useTranslations("onboarding");
  const tTypes = useTranslations("userTypes");
  const tStages = useTranslations("journeyStages");
  const tGoals = useTranslations("goals");
  const locale = useLocale() as Locale;
  const router = useRouter();
  const pathname = usePathname();
  const supabase = useMemo(() => createClient(), []);
  const heading = useRef<HTMLHeadingElement>(null);

  const [step, setStep] = useState(0);
  const [userType, setUserType] = useState<UserType | null>(initial.userType);
  const [stage, setStage] = useState<JourneyStage | null>(initial.journeyStage);
  const [goals, setGoals] = useState<string[]>(initial.goals);
  const [city, setCity] = useState(initial.city);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(false);
  const [needChoice, setNeedChoice] = useState(false);

  useEffect(() => {
    heading.current?.focus();
  }, [step]);

  const key = STEPS[step];
  const last = step === STEPS.length - 1;

  function next() {
    if ((key === "userType" && !userType) || (key === "journeyStage" && !stage)) {
      setNeedChoice(true);
      return;
    }
    setNeedChoice(false);
    if (last) void finish();
    else setStep(step + 1);
  }

  async function finish() {
    setSaving(true);
    setError(false);
    const { error } = await supabase
      .from("profiles")
      .update({
        locale,
        user_type: userType,
        journey_stage: stage,
        goals,
        city: city.trim() || null,
        onboarding_completed_at: new Date().toISOString(),
      })
      .eq("id", userId);
    if (error) {
      setError(true);
      setSaving(false);
      return;
    }
    router.replace("/app");
    router.refresh();
  }

  return (
    <div className="space-y-6">
      <div>
        <p className="text-sm font-semibold text-muted">{t("progress", { current: step + 1, total: STEPS.length })}</p>
        <div
          role="progressbar"
          aria-valuemin={1}
          aria-valuemax={STEPS.length}
          aria-valuenow={step + 1}
          aria-label={t("progressLabel")}
          className="mt-2 h-2 overflow-hidden rounded-full bg-line"
        >
          <div className="h-full bg-action transition-[width]" style={{ width: `${((step + 1) / STEPS.length) * 100}%` }} />
        </div>
      </div>

      <div>
        <h1 ref={heading} tabIndex={-1} className="text-2xl font-extrabold outline-none sm:text-3xl">
          {t(`${key}.title`)}
        </h1>
        <p className="mt-2 text-muted">{t(`${key}.hint`)}</p>
      </div>

      {key === "language" && (
        <div role="radiogroup" aria-label={t("language.title")} className="space-y-3">
          {locales.map((l) => (
            <Choice key={l} selected={l === locale} onClick={() => l !== locale && router.replace(pathname, { locale: l })}>
              <span lang={LOCALES[l].hreflang}>{LOCALES[l].label}</span>
            </Choice>
          ))}
        </div>
      )}

      {key === "userType" && (
        <div role="radiogroup" aria-label={t("userType.title")} className="space-y-3">
          {USER_TYPES.map((v) => (
            <Choice key={v} selected={userType === v} onClick={() => setUserType(v)}>
              {tTypes(v)}
            </Choice>
          ))}
        </div>
      )}

      {key === "journeyStage" && (
        <div role="radiogroup" aria-label={t("journeyStage.title")} className="space-y-3">
          {JOURNEY_STAGES.map((v) => (
            <Choice key={v} selected={stage === v} onClick={() => setStage(v)}>
              {tStages(v)}
            </Choice>
          ))}
        </div>
      )}

      {key === "goals" && (
        <div role="group" aria-label={t("goals.title")} className="grid gap-3 sm:grid-cols-2">
          {GOALS.map((g) => (
            <Choice
              key={g}
              multi
              selected={goals.includes(g)}
              onClick={() => setGoals((cur) => (cur.includes(g) ? cur.filter((x) => x !== g) : [...cur, g]))}
            >
              {tGoals(g)}
            </Choice>
          ))}
        </div>
      )}

      {key === "city" && (
        <Field id="onb-city" label={t("city.label")} hint={t("city.help")}>
          <Input id="onb-city" value={city} onChange={(e) => setCity(e.target.value)} list="onb-cities" maxLength={80} autoComplete="address-level2" hint={t("city.help")} />
          <datalist id="onb-cities">
            {CITY_SUGGESTIONS.map((c) => (
              <option key={c} value={c} />
            ))}
          </datalist>
        </Field>
      )}

      {needChoice && <Alert tone="error">{t("chooseOne")}</Alert>}
      {error && <Alert tone="error">{t("saveError")}</Alert>}

      <div className="flex items-center justify-between gap-3">
        <Button variant="ghost" onClick={() => setStep(step - 1)} disabled={step === 0 || saving} className={step === 0 ? "invisible" : ""}>
          {t("back")}
        </Button>
        <div className="flex items-center gap-2">
          {(key === "goals" || key === "city") && !saving && (
            <Button variant="ghost" onClick={() => (last ? void finish() : setStep(step + 1))}>
              {t("skip")}
            </Button>
          )}
          <Button onClick={next} loading={saving}>
            {last ? t("finish") : t("next")}
          </Button>
        </div>
      </div>
    </div>
  );
}

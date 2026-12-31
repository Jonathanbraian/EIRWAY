"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";

function Star({ filled }: { filled: boolean }) {
  return (
    <svg viewBox="0 0 24 24" className="size-8" aria-hidden="true" focusable="false">
      <path
        d="m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z"
        strokeWidth="1.6"
        strokeLinejoin="round"
        className={filled ? "fill-accent stroke-accent-strong" : "fill-transparent stroke-muted"}
      />
    </svg>
  );
}

/** Five 44px radio stars (native radios: keyboard arrows work and screen readers announce "N of 5"). */
export function StarRating({ name, value, onChange, error }: { name: string; value: number; onChange: (v: number) => void; error?: boolean }) {
  const t = useTranslations("feedback");
  const [hover, setHover] = useState(0);
  const shown = hover || value;
  return (
    <fieldset role="radiogroup" aria-label={t("rating")} aria-invalid={error} className="min-w-0 border-0 p-0">
      <legend className="mb-1.5 block text-sm font-semibold">{t("rating")}</legend>
      <div className="flex gap-1" onMouseLeave={() => setHover(0)}>
        {[1, 2, 3, 4, 5].map((n) => (
          <label
            key={n}
            onMouseEnter={() => setHover(n)}
            className="relative flex size-11 cursor-pointer items-center justify-center rounded-md has-[:focus-visible]:outline has-[:focus-visible]:outline-[3px] has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-[var(--eir-focus)]"
          >
            <input
              type="radio"
              name={name}
              value={n}
              checked={value === n}
              onChange={() => onChange(n)}
              aria-label={t("ratingOption", { rating: n })}
              className="absolute inset-0 size-full cursor-pointer opacity-0"
            />
            <Star filled={n <= shown} />
          </label>
        ))}
      </div>
    </fieldset>
  );
}

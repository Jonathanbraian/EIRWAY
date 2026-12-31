"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import type { ModuleKey } from "@/lib/modules";
import { Icon } from "../icons";
import { ModuleImage, JourneyMark } from "../ModuleImage";
import { Badge } from "../ui/Feedback";

export interface ExploreModule {
  key: ModuleKey | "journey";
  name: string;
  description: string;
  state: "included" | "premium" | "soon";
  href: string;
}

const tone = { included: "success", premium: "neutral", soon: "accent" } as const;

/** Search box + 2 column grid. The search filters the cards by name, on this screen only. */
export function ExploreGrid({ modules }: { modules: ExploreModule[] }) {
  const t = useTranslations("explore");
  const tState = useTranslations("moduleState");
  const [q, setQ] = useState("");
  const query = q.trim().toLocaleLowerCase();
  const shown = modules.filter((m) => m.name.toLocaleLowerCase().includes(query));

  return (
    <div className="space-y-5">
      <div className="relative">
        <Icon name="search2" className="pointer-events-none absolute start-3.5 top-1/2 size-5 -translate-y-1/2 text-muted" />
        <input
          type="search"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          aria-label={t("searchLabel")}
          placeholder={t("searchPlaceholder")}
          className="min-h-12 w-full rounded-lg border border-line bg-surface ps-11 pe-3 text-base text-ink placeholder:text-muted focus-visible:border-action"
        />
      </div>
      <p role="status" className="sr-only">
        {t("results", { count: shown.length })}
      </p>
      {shown.length === 0 ? (
        <p className="rounded-lg border border-line bg-surface p-6 text-center text-muted">{t("noResults")}</p>
      ) : (
        <ul className="grid grid-cols-2 gap-3">
          {shown.map((m) => {
            const gray = m.state === "premium";
            return (
              <li key={m.key}>
                <Link
                  href={m.href as "/app"}
                  className={`flex h-full flex-col gap-3 rounded-lg border border-line p-4 hover:bg-soft ${gray ? "bg-page" : "bg-surface"}`}
                >
                  <span className="flex items-start justify-between gap-2">
                    {m.key === "journey" ? <JourneyMark className="size-11" /> : <ModuleImage moduleKey={m.key} className="size-11" muted={gray} />}
                    {gray ? (
                      <span className="inline-flex items-center rounded-full bg-line px-2.5 py-0.5 text-xs font-semibold text-ink">{tState(m.state)}</span>
                    ) : (
                      <Badge tone={tone[m.state] === "neutral" ? "success" : tone[m.state]}>{tState(m.state)}</Badge>
                    )}
                  </span>
                  <span>
                    <span className="block font-bold leading-tight">{m.name}</span>
                    <span className="mt-1 block text-sm text-muted">{m.description}</span>
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}

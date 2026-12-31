import { useTranslations } from "next-intl";

export interface WeekEvent {
  id: string;
  title: string;
  when: string;
}

/**
 * "This week in <city>". Ready for when events exist; renders nothing without events,
 * so no placeholder content is ever shown.
 */
export function WeekEvents({ events, city }: { events: WeekEvent[]; city: string | null }) {
  const t = useTranslations("dashboard");
  if (events.length === 0 || !city) return null;
  return (
    <section aria-labelledby="week-heading">
      <h2 id="week-heading" className="mb-3 text-xl font-bold">
        {t("thisWeekIn", { city })}
      </h2>
      <ul className="space-y-2">
        {events.map((e) => (
          <li key={e.id} className="rounded-lg border border-line bg-surface p-4">
            <p className="font-semibold">{e.title}</p>
            <p className="text-sm text-muted">{e.when}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}

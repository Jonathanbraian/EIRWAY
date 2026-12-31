import { getTranslations } from "next-intl/server";
import { LOCALES, type Locale } from "@/i18n/config";
import { createPublicClient } from "@/lib/supabase/public";
import { Container, Section } from "../ui/Container";

interface PublicFeedback {
  id: string;
  first_name: string;
  country: string | null;
  user_type: string | null;
  rating: number;
  message: string;
}

async function latestFeedback(): Promise<PublicFeedback[]> {
  const supabase = createPublicClient();
  if (!supabase) return [];
  try {
    const { data } = await supabase
      .from("feedback_public")
      .select("id, first_name, country, user_type, rating, message")
      .order("created_at", { ascending: false })
      .limit(6);
    return data ?? [];
  } catch {
    return [];
  }
}

function Stars({ rating, label }: { rating: number; label: string }) {
  return (
    <div role="img" aria-label={label} className="flex gap-0.5">
      {[1, 2, 3, 4, 5].map((n) => (
        <svg key={n} viewBox="0 0 24 24" className="size-5" aria-hidden="true" focusable="false">
          <path
            d="m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z"
            strokeWidth="1.6"
            strokeLinejoin="round"
            className={n <= rating ? "fill-accent stroke-accent-strong" : "fill-transparent stroke-line"}
          />
        </svg>
      ))}
    </div>
  );
}

/** Approved customer feedback only. Renders nothing when there is none (no placeholder quotes, ever). */
export async function Testimonials({ locale }: { locale: Locale }) {
  const items = await latestFeedback();
  if (items.length === 0) return null;
  const t = await getTranslations({ locale, namespace: "testimonials" });
  const tTypes = await getTranslations({ locale, namespace: "userTypes" });
  const regions = new Intl.DisplayNames([LOCALES[locale].intl], { type: "region" });
  const countryName = (code: string | null) => {
    if (!code) return null;
    try {
      return regions.of(code) ?? code;
    } catch {
      return code;
    }
  };

  return (
    <Section>
      <Container>
        <h2 className="text-3xl font-extrabold">{t("title")}</h2>
        <ul className="mt-8 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {items.map((f) => {
            const meta = [countryName(f.country), f.user_type && tTypes.has(f.user_type) ? tTypes(f.user_type) : null].filter(Boolean);
            return (
              <li key={f.id} className="flex flex-col gap-4 rounded-lg border border-line bg-surface p-6">
                <Stars rating={f.rating} label={t("ratingLabel", { rating: f.rating })} />
                <blockquote className="flex-1 text-ink">
                  <p>&ldquo;{f.message}&rdquo;</p>
                </blockquote>
                <div className="flex items-center gap-3">
                  <span aria-hidden="true" className="flex size-10 shrink-0 items-center justify-center rounded-full bg-deep font-bold uppercase text-on-deep">
                    {Array.from(f.first_name)[0]}
                  </span>
                  <div className="min-w-0">
                    <p className="font-semibold">{f.first_name}</p>
                    {meta.length > 0 && <p className="text-sm text-muted">{meta.join(" · ")}</p>}
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      </Container>
    </Section>
  );
}

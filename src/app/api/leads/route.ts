import { NextResponse } from "next/server";
import { z } from "zod";
import { createPublicClient } from "@/lib/supabase/public";
import { rateLimit } from "@/lib/rate-limit";
import { JOURNEY_STAGES, USER_TYPES } from "@/lib/types";
import { locales } from "@/i18n/config";

const short = (max: number) =>
  z
    .string()
    .trim()
    .max(max)
    .optional()
    .transform((v) => (v ? v : undefined));

const schema = z.object({
  name: z.string().trim().min(1).max(120),
  email: z.string().trim().toLowerCase().email().max(254),
  country: short(8),
  preferred_locale: z.enum(locales as [string, ...string[]]).optional(),
  user_type: z.enum(USER_TYPES).optional(),
  journey_stage: z.enum(JOURNEY_STAGES).optional(),
  marketing_consent: z.boolean().default(false),
  source: short(64),
  utm_source: short(128),
  utm_medium: short(128),
  utm_campaign: short(128),
  // Anti-spam
  website: z.string().optional(), // honeypot: real users never see or fill it
  elapsed_ms: z.number().optional(), // time between render and submit
});

const ok = () => NextResponse.json({ ok: true });

export async function POST(request: Request) {
  const forwarded = request.headers.get("x-nf-client-connection-ip") ?? request.headers.get("x-forwarded-for") ?? "";
  const ip = forwarded.split(",")[0]?.trim() || "unknown";
  if (!rateLimit(`lead:${ip}`)) {
    return NextResponse.json({ ok: false, error: "rate_limited" }, { status: 429 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ ok: false, error: "invalid" }, { status: 400 });
  }
  const parsed = schema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ ok: false, error: "invalid" }, { status: 400 });

  const { website, elapsed_ms, ...lead } = parsed.data;
  // Bots get a fake success so they do not adapt.
  if (website || (typeof elapsed_ms === "number" && elapsed_ms < 1500)) return ok();

  const supabase = createPublicClient();
  if (!supabase) return NextResponse.json({ ok: false, error: "unavailable" }, { status: 503 });

  const { error } = await supabase.from("leads").insert({
    ...lead,
    consent_at: lead.marketing_consent ? new Date().toISOString() : null,
  });
  // 23505 = this email is already registered: treat as success without revealing it.
  if (error && error.code !== "23505") {
    return NextResponse.json({ ok: false, error: "unavailable" }, { status: 502 });
  }
  return ok();
}

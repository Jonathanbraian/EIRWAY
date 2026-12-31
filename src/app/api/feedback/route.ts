import { NextResponse } from "next/server";
import { z } from "zod";
import { createPublicClient } from "@/lib/supabase/public";
import { rateLimit } from "@/lib/rate-limit";
import { USER_TYPES } from "@/lib/types";
import { locales } from "@/i18n/config";

const optional = (max: number) =>
  z
    .string()
    .trim()
    .max(max)
    .optional()
    .transform((v) => (v ? v : undefined));

const schema = z.object({
  first_name: z.string().trim().min(1).max(60),
  country: optional(8),
  user_type: z.enum(USER_TYPES).optional(),
  rating: z.number().int().min(1).max(5),
  message: z.string().trim().min(10).max(1000),
  email: z
    .string()
    .trim()
    .toLowerCase()
    .max(254)
    .optional()
    .transform((v) => (v ? v : undefined))
    .pipe(z.string().email().optional()),
  locale: z.enum(locales as [string, ...string[]]).optional(),
  publish_consent: z.boolean().default(false),
  // Anti-spam
  website: z.string().optional(), // honeypot
  elapsed_ms: z.number().optional(),
});

const ok = () => NextResponse.json({ ok: true });

export async function POST(request: Request) {
  const forwarded = request.headers.get("x-nf-client-connection-ip") ?? request.headers.get("x-forwarded-for") ?? "";
  const ip = forwarded.split(",")[0]?.trim() || "unknown";
  if (!rateLimit(`feedback:${ip}`, 3)) {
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

  const { website, elapsed_ms, ...feedback } = parsed.data;
  // Bots get a fake success so they do not adapt.
  if (website || (typeof elapsed_ms === "number" && elapsed_ms < 2000)) return ok();

  const supabase = createPublicClient();
  if (!supabase) return NextResponse.json({ ok: false, error: "unavailable" }, { status: 503 });

  // `approved` is never sent: it defaults to false and the database policy rejects anything else.
  const { error } = await supabase.from("feedback").insert({
    ...feedback,
    consent_at: feedback.publish_consent ? new Date().toISOString() : null,
  });
  if (error) return NextResponse.json({ ok: false, error: "unavailable" }, { status: 502 });
  return ok();
}

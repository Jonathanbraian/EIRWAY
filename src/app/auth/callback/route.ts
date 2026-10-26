import { NextResponse, type NextRequest } from "next/server";
import type { EmailOtpType } from "@supabase/supabase-js";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/env";
import { defaultLocale } from "@/i18n/config";

/** Handles the links in Supabase emails (verify email, reset password). */
export async function GET(request: NextRequest) {
  const { searchParams, origin } = request.nextUrl;
  const code = searchParams.get("code");
  const tokenHash = searchParams.get("token_hash");
  const type = searchParams.get("type") as EmailOtpType | null;
  const rawNext = searchParams.get("next") ?? "";
  // Only allow same-site relative paths.
  const next = rawNext.startsWith("/") && !rawNext.startsWith("//") ? rawNext : `/${defaultLocale}/app`;
  const localeMatch = next.match(/^\/([^/]+)/);
  const loginPath = `/${localeMatch?.[1] ?? defaultLocale}/app/login`;

  if (isSupabaseConfigured()) {
    const supabase = await createClient();
    let error: unknown = new Error("missing_params");
    if (code) ({ error } = await supabase.auth.exchangeCodeForSession(code));
    else if (tokenHash && type) ({ error } = await supabase.auth.verifyOtp({ type, token_hash: tokenHash }));
    if (!error) return NextResponse.redirect(`${origin}${next}`);
  }
  return NextResponse.redirect(`${origin}${loginPath}?error=link`);
}

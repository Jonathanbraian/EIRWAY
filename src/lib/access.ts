import { cache } from "react";
import { redirect } from "@/i18n/navigation";
import type { Locale } from "@/i18n/config";
import { isSupabaseConfigured } from "./env";
import { createClient } from "./supabase/server";
import { getEntitlements, hasActiveMembership, type Entitlements } from "./membership";
import type { Profile } from "./types";

export const getUser = cache(async () => {
  if (!isSupabaseConfigured()) return null;
  const supabase = await createClient();
  const { data } = await supabase.auth.getUser();
  return data.user;
});

export const getProfile = cache(async (userId: string): Promise<Profile | null> => {
  const supabase = await createClient();
  const { data } = await supabase
    .from("profiles")
    .select(
      "id, full_name, locale, country_of_origin, user_type, journey_stage, city, goals, onboarding_completed_at, marketing_consent",
    )
    .eq("id", userId)
    .maybeSingle();
  return (data as Profile | null) ?? null;
});

/** Any signed-in user. Redirects to the language/welcome screen otherwise. */
export async function requireUser(locale: Locale) {
  const user = await getUser();
  if (!user) redirect({ href: "/app/welcome", locale });
  const profile = await getProfile(user!.id);
  return { user: user!, profile };
}

/**
 * Full member access: signed in, onboarding done, active membership.
 * Without a membership only onboarding, paywall and account are reachable.
 */
export async function requireMember(locale: Locale): Promise<{
  user: NonNullable<Awaited<ReturnType<typeof getUser>>>;
  profile: Profile | null;
  entitlements: Entitlements;
}> {
  const { user, profile } = await requireUser(locale);
  if (!profile?.onboarding_completed_at) redirect({ href: "/app/onboarding", locale });
  const entitlements = await getEntitlements(user.id);
  if (!hasActiveMembership(entitlements)) redirect({ href: "/app/paywall", locale });
  return { user, profile, entitlements };
}

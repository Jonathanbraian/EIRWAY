import type { AuthError } from "@supabase/supabase-js";

export type AuthErrorKey =
  | "invalidCredentials"
  | "emailNotConfirmed"
  | "alreadyRegistered"
  | "weakPassword"
  | "rateLimited"
  | "generic";

/** Maps a Supabase auth error to a key under `auth.errors` (never shows raw English messages). */
export function authErrorKey(error: AuthError | null): AuthErrorKey {
  const code = error?.code ?? "";
  if (code === "invalid_credentials") return "invalidCredentials";
  if (code === "email_not_confirmed") return "emailNotConfirmed";
  if (code === "user_already_exists" || code === "email_exists") return "alreadyRegistered";
  if (code === "weak_password") return "weakPassword";
  if (code.includes("rate_limit") || error?.status === 429) return "rateLimited";
  return "generic";
}

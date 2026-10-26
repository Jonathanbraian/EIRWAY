import { createBrowserClient } from "@supabase/ssr";

/**
 * Browser client. Without configuration it still builds (so pages render and show
 * the "not configured" notice); requests then fail and surface as normal form errors.
 */
export function createClient() {
  return createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL || "http://localhost:54321",
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "not-configured",
  );
}

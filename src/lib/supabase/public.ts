import { createClient } from "@supabase/supabase-js";
import { isSupabaseConfigured } from "../env";

/** Cookie-less anon client for public reads (lets pages be statically rendered). */
export function createPublicClient() {
  if (!isSupabaseConfigured()) return null;
  return createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

import "server-only";
import { createClient as createSupabaseClient } from "@supabase/supabase-js";
import { env, getSupabaseSecretKey } from "@/env";

export function createAdminClient() {
  return createSupabaseClient(
    env.NEXT_PUBLIC_SUPABASE_URL || "https://nhmarliyovmucuqryceg.supabase.co",
    getSupabaseSecretKey(),
    {
      auth: {
        persistSession: false,
        autoRefreshToken: false,
      },
    }
  );
}

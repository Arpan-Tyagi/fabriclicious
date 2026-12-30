import "server-only";
import { createClient as createSupabaseClient } from "@supabase/supabase-js";
import { env, getSupabasePublishableKey } from "@/env";

export function createPublicClient() {
  return createSupabaseClient(
    env.NEXT_PUBLIC_SUPABASE_URL || "https://nhmarliyovmucuqryceg.supabase.co",
    getSupabasePublishableKey(),
    {
      auth: {
        persistSession: false,
        autoRefreshToken: false,
      },
      global: {
        fetch: (input, init) =>
          fetch(input, {
            ...init,
            cache: "no-store",
          }),
      },
    }
  );
}

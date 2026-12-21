import "server-only";
import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import type { Database } from "@/types/database";
import { getSupabaseConfig } from "./config";

export async function createServerSupabase(writable = false) {
  const config = getSupabaseConfig();
  if (!config) return null;

  const store = await cookies();
  return createServerClient<Database>(config.url, config.key, {
    cookies: {
      getAll: () => store.getAll(),
      setAll(changes) {
        // Proxy handles refresh for read-only Server Components.
        if (!writable) return;
        for (const { name, value, options } of changes) {
          store.set(name, value, options);
        }
      },
    },
  });
}

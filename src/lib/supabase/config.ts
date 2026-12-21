import { z } from "zod";

const configSchema = z.object({
  url: z.url({ protocol: /^https?$/ }),
  key: z.string().startsWith("sb_publishable_").min(20),
});

export function getSupabaseConfig() {
  const result = configSchema.safeParse({
    url: process.env.NEXT_PUBLIC_SUPABASE_URL,
    key: process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY,
  });
  return result.success ? result.data : null;
}

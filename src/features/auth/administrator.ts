import "server-only";
import { createServerSupabase } from "@/lib/supabase/server";

export async function getAdministrator() {
  const client = await createServerSupabase();
  if (!client) return { status: "unavailable" } as const;

  const { data, error } = await client.auth.getUser();
  if (error || !data.user) return { status: "anonymous" } as const;

  const membership = await client
    .from("administrators")
    .select("user_id,display_name")
    .eq("user_id", data.user.id)
    .maybeSingle();

  if (membership.error) return { status: "unavailable" } as const;
  if (!membership.data) return { status: "denied" } as const;
  return { status: "authorized", user: data.user, displayName: membership.data.display_name, client } as const;
}

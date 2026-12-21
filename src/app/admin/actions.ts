"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import { createServerSupabase } from "@/lib/supabase/server";

const credentials = z.object({
  email: z.email().max(254),
  password: z.string().min(1).max(1024),
});

export async function signIn(form: FormData) {
  const input = credentials.safeParse({
    email: form.get("email"),
    password: form.get("password"),
  });
  const client = await createServerSupabase(true);
  if (!client || !input.success) redirect("/admin?error=access");
  const { error } = await client.auth.signInWithPassword(input.data);
  if (error) redirect("/admin?error=access");
  redirect("/admin");
}

export async function signOut() {
  const client = await createServerSupabase(true);
  const result = await client?.auth.signOut({ scope: "local" });
  if (!result || result.error) redirect("/admin?error=logout");
  redirect("/admin");
}

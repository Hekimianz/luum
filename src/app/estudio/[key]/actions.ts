"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import { createServerSupabase } from "@/lib/supabase/server";
import { getSupabaseConfig } from "@/lib/supabase/config";
import { requireStudioPath } from "@/features/auth/studio-request";

function loginEmail(input: FormDataEntryValue | null) {
  if (typeof input !== "string") return "";
  const value = input.trim().toLowerCase();
  if (getSupabaseConfig()?.url === "http://127.0.0.1:54321" && (value === "aram" || value === "fer")) {
    return value + "@luum.example.com";
  }
  return value;
}

const credentials = z.object({
  email: z.email().max(254),
  password: z.string().min(1).max(1024),
});

export async function signIn(form: FormData) {
  const path = await requireStudioPath();
  const input = credentials.safeParse({
    email: loginEmail(form.get("email")),
    password: form.get("password"),
  });
  const client = await createServerSupabase(true);
  if (!client || !input.success) redirect(`${path}?error=access`);
  const { error } = await client.auth.signInWithPassword(input.data);
  if (error) redirect(`${path}?error=access`);
  const access = await client.rpc("record_admin_access", { p_action: "login" });
  if (access.error && access.error.code !== "42501") {
    await client.auth.signOut({ scope: "local" });
    redirect(`${path}?error=access`);
  }
  redirect(path);
}

export async function signOut() {
  const path = await requireStudioPath();
  const client = await createServerSupabase(true);
  await client?.rpc("record_admin_access", { p_action: "logout_request" });
  const result = await client?.auth.signOut({ scope: "local" });
  if (!result || result.error) redirect(`${path}?error=logout`);
  redirect(path);
}

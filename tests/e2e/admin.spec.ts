import { execFileSync } from "node:child_process";
import { randomUUID } from "node:crypto";
import { parseEnv } from "node:util";
import { readFileSync } from "node:fs";
import { expect, test } from "@playwright/test";
import { createClient } from "@supabase/supabase-js";
import type { Database } from "../../src/types/database";

function localAdminClient() {
  const settings = parseEnv(readFileSync(".env.local", "utf8"));
  const local = parseEnv(execFileSync(process.execPath, [
    "node_modules/supabase/dist/supabase.js", "status", "-o", "env",
  ], { encoding: "utf8" }));

  if (
    local.API_URL !== "http://127.0.0.1:54321" ||
    !local.SECRET_KEY ||
    settings.NEXT_PUBLIC_SUPABASE_URL !== local.API_URL ||
    settings.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY !== local.PUBLISHABLE_KEY
  ) {
    throw new Error("Admin tests require the local LUUM Supabase stack");
  }

  return createClient<Database>(local.API_URL, local.SECRET_KEY, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

test("admin access follows membership changes and ends on sign-out", async ({ page }) => {
  const client = localAdminClient();
  const email = `luum-demo-${randomUUID()}@example.com`;
  const password = randomUUID();
  const { data, error } = await client.auth.admin.createUser({ email, password, email_confirm: true });
  if (error || !data.user) throw error ?? new Error("Missing test user");

  try {
    await page.goto("/admin");
    await page.getByLabel("Correo electrónico").fill(email);
    await page.getByLabel("Contraseña").fill(password);
    await page.getByRole("button", { name: "Iniciar sesión" }).click();
    await expect(page.getByText("Esta cuenta no tiene acceso al panel.")).toBeVisible();

    const membership = await client.from("administrators").insert({ user_id: data.user.id });
    if (membership.error) throw membership.error;
    await page.reload();
    await expect(page.getByText(/Sesión de administración activa/)).toContainText(email);

    await page.getByRole("button", { name: "Cerrar sesión" }).click();
    await expect(page.getByRole("button", { name: "Iniciar sesión" })).toBeVisible();
  } finally {
    const cleanup = await client.auth.admin.deleteUser(data.user.id);
    if (cleanup.error) throw cleanup.error;
  }
});

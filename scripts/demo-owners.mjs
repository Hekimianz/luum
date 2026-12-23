import { execFileSync } from "node:child_process";
import { randomBytes } from "node:crypto";
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { parseEnv } from "node:util";
import { createClient } from "@supabase/supabase-js";

const output = ".env.admin-demo.local";
if (existsSync(output)) throw new Error("Demo credentials already exist. Refusing to overwrite them.");
execFileSync("git", ["check-ignore", "--quiet", output]);
const settings = parseEnv(readFileSync(".env.local", "utf8"));
const local = parseEnv(execFileSync(process.execPath, [
  "node_modules/supabase/dist/supabase.js", "status", "-o", "env",
], { encoding: "utf8" }));
if (local.API_URL !== "http://127.0.0.1:54321" || !local.SECRET_KEY || !local.PUBLISHABLE_KEY ||
  settings.NEXT_PUBLIC_SUPABASE_URL !== local.API_URL ||
  settings.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY !== local.PUBLISHABLE_KEY) {
  throw new Error("Expected the local LUUM Supabase stack");
}

const client = createClient(local.API_URL, local.SECRET_KEY, {
  auth: { persistSession: false, autoRefreshToken: false },
});
const credentials = ["# Local demo only. Never use these accounts outside local Supabase."];
const created = [];
try {
  for (const index of [1, 2]) {
    const email = `luum-demo-owner-${index}@example.com`;
    const password = randomBytes(24).toString("base64url");
    const { data, error } = await client.auth.admin.createUser({ email, password, email_confirm: true });
    if (error || !data.user) throw new Error("Unable to create a new demo identity. Check local Authentication.");
    created.push({ user_id: data.user.id });
    credentials.push(`DEMO_${index}_EMAIL=${email}`, `DEMO_${index}_PASSWORD=${password}`, "");
  }
  await client.from("administrators").insert(created).throwOnError();
  writeFileSync(output, credentials.join("\n"), { flag: "wx", mode: 0o600 });
  console.log("Local demo owners created. Open .env.admin-demo.local for their sign-in details.");
} catch (error) {
  for (const { user_id } of created) await client.auth.admin.deleteUser(user_id);
  throw error;
}

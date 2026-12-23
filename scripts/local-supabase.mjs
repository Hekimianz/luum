import { execFileSync } from "node:child_process";
import { parseEnv } from "node:util";
import { writeFileSync } from "node:fs";
import { randomBytes } from "node:crypto";

const status = execFileSync(process.execPath, [
  "node_modules/supabase/dist/supabase.js", "status", "-o", "env",
], { encoding: "utf8" });
const { API_URL, PUBLISHABLE_KEY } = parseEnv(status);
if (API_URL !== "http://127.0.0.1:54321" || !PUBLISHABLE_KEY?.startsWith("sb_publishable_")) {
  throw new Error("Expected the local LUUM Supabase stack");
}

writeFileSync(".env.local", [
  "NEXT_PUBLIC_SUPABASE_URL=" + API_URL,
  "NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=" + PUBLISHABLE_KEY,
  "LUUM_ADMIN_PATH=/estudio/" + randomBytes(16).toString("hex"),
  "",
].join("\n"), { flag: "wx" });

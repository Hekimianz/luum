import { randomBytes } from "node:crypto";
import { appendFileSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { parseEnv } from "node:util";
import { execFileSync } from "node:child_process";

const config = ".env.local";
const shortcut = ".tmp/LUUM.url";
for (const file of [config, shortcut]) execFileSync("git", ["check-ignore", "--quiet", file]);

const settings = parseEnv(readFileSync(config, "utf8"));
if (settings.NEXT_PUBLIC_SUPABASE_URL !== "http://127.0.0.1:54321") {
  throw new Error("Expected the local LUUM stack.");
}
const path = settings.LUUM_ADMIN_PATH ?? "/estudio/" + randomBytes(16).toString("hex");
if (!/^\/estudio\/[a-f0-9]{32}$/.test(path)) throw new Error("Check LUUM_ADMIN_PATH in .env.local.");
if (!settings.LUUM_ADMIN_PATH) appendFileSync(config, "\nLUUM_ADMIN_PATH=" + path + "\n");
mkdirSync(".tmp", { recursive: true });
writeFileSync(shortcut, "[InternetShortcut]\r\nURL=http://localhost:3000" + path + "\r\n", { mode: 0o600 });
console.log("Local shortcut ready in .tmp/LUUM.url");

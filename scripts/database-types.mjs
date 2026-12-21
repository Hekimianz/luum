import { execFileSync } from "node:child_process";
import { writeFileSync } from "node:fs";

const types = execFileSync(process.execPath, ["node_modules/supabase/dist/supabase.js", "gen", "types", "typescript", "--schema", "public"], {
  encoding: "utf8",
  stdio: ["ignore", "pipe", "inherit"],
});
if (!types.includes("export type Database")) throw new Error("Missing database types");
writeFileSync("src/types/database.ts", types.trim().replace(/[ \t]+$/gm, "") + "\n");

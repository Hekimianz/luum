import { defineConfig, globalIgnores } from "eslint/config";
import coreVitals from "eslint-config-next/core-web-vitals";
import typescript from "eslint-config-next/typescript";

export default defineConfig([
  ...coreVitals,
  ...typescript,
  globalIgnores([".tmp/**", "coverage/**", "playwright-report/**", "test-results/**", "src/types/database.ts"]),
]);

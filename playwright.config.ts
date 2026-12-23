import { defineConfig, devices } from "@playwright/test";
import { randomBytes } from "node:crypto";

const baseURL = "http://127.0.0.1:3210";
// Keep the owner's private address out of browser traces and test reports.
process.env.LUUM_E2E_PATH ??= "/estudio/" + randomBytes(16).toString("hex");

export default defineConfig({
  testDir: "./tests/e2e",
  forbidOnly: !!process.env.CI,
  use: {
    baseURL,
    locale: "es-MX",
    trace: "retain-on-failure",
  },
  projects: [
    { name: "desktop", use: { ...devices["Desktop Chrome"] } },
    { name: "mobile", use: { ...devices["Pixel 7"], reducedMotion: "reduce" } },
  ],
  webServer: {
    command: "npm run start -- --hostname 127.0.0.1 --port 3210",
    // Never contact a payment provider from browser tests, even with a local .env.
    env: { MERCADO_PAGO_TEST_ACCESS_TOKEN: "", LUUM_ADMIN_PATH: process.env.LUUM_E2E_PATH },
    url: baseURL,
    reuseExistingServer: false,
  },
});

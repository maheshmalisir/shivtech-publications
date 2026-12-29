import { defineConfig, devices } from "@playwright/test";
/** Needs a throwaway database: DATABASE_URL must be migrated, seeded and hold the admin below. See README. */
const env = { SITE_URL: "http://localhost:3100", RAZORPAY_KEY_ID: "rzp_test_key", RAZORPAY_KEY_SECRET: "rzp_test_secret", RAZORPAY_WEBHOOK_SECRET: "rzp_test_hook", RAZORPAY_API_BASE: "http://127.0.0.1:4010" };
export default defineConfig({
  testDir: "tests", timeout: 45_000, workers: 3, fullyParallel: true, reporter: "list",
  use: { baseURL: env.SITE_URL, trace: "retain-on-failure", launchOptions: { executablePath: process.env.CHROMIUM_PATH || undefined } },
  projects: [{ name: "desktop", use: { ...devices["Desktop Chrome"] } }, { name: "phone", use: { ...devices["Pixel 7"] }, grep: /@phone/ }],
  webServer: [
    { command: "node tests/razorpay-stub.mjs", url: "http://127.0.0.1:4010/ok" },
    { command: "npx next start -p 3100", url: env.SITE_URL, env },
  ],
});

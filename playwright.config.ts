import { defineConfig, devices } from "@playwright/test";
/** Needs a throwaway database: an empty one is filled when the server starts. See README. */
const port = Number(process.env.TEST_PORT ?? 3100), bank = port + 1000; // set TEST_PORT to run two suites side by side
const env = { SITE_URL: `http://localhost:${port}`, RAZORPAY_KEY_ID: "rzp_test_key", RAZORPAY_KEY_SECRET: "rzp_test_secret", RAZORPAY_WEBHOOK_SECRET: "rzp_test_hook", RAZORPAY_API_BASE: `http://127.0.0.1:${bank}`, ADMIN_EMAIL: "admin@example.com", ADMIN_PASSWORD: process.env.ADMIN_PASSWORD ?? "admin-test-123" };
export default defineConfig({
  testDir: "tests", outputDir: `test-results/${port}`, timeout: 45_000, workers: 3, fullyParallel: true, reporter: "list",
  use: { baseURL: env.SITE_URL, trace: "retain-on-failure", launchOptions: { executablePath: process.env.CHROMIUM_PATH || undefined } },
  projects: [{ name: "desktop", use: { ...devices["Desktop Chrome"] } }, { name: "phone", use: { ...devices["Pixel 7"] }, grep: /@phone/ }],
  webServer: [
    { command: `node tests/razorpay-stub.mjs ${bank}`, url: `http://127.0.0.1:${bank}/ok` },
    { command: `npx next start -p ${port}`, url: env.SITE_URL, env },
  ],
});

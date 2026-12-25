import { defineConfig, devices } from "@playwright/test";

/**
 * Runs against the production build, so run `npm run build` first.
 * Set PLAYWRIGHT_BASE_URL to test a preview link instead. Nothing here sends a real email.
 */
const port = process.env.PORT ?? "3100";
const target = process.env.PLAYWRIGHT_BASE_URL;
const channel = process.env.PLAYWRIGHT_CHANNEL;

export default defineConfig({
  testDir: "./e2e",
  fullyParallel: true,
  workers: 2,
  reporter: [["list"]],
  webServer: target ? undefined : { command: `npx next start --hostname 127.0.0.1 --port ${port}`, url: `http://127.0.0.1:${port}`, reuseExistingServer: !process.env.CI, env: { RESEND_API_KEY: "" } },
  use: {
    baseURL: target ?? `http://127.0.0.1:${port}`,
    channel,
    trace: "on-first-retry",
    extraHTTPHeaders: process.env.VERCEL_AUTOMATION_BYPASS_SECRET ? { "x-vercel-protection-bypass": process.env.VERCEL_AUTOMATION_BYPASS_SECRET } : undefined,
  },
  projects: [
    { name: "desktop", use: { ...devices["Desktop Chrome"], channel } },
    { name: "phone", use: { ...devices["Pixel 7"], channel } },
  ],
});

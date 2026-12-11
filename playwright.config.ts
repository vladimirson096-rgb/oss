import { defineConfig, devices } from "@playwright/test";

const PORT = 3100;
export const TEST_DB = process.env.E2E_DATABASE_URL ?? "postgres://dp:dp@localhost:5432/dentaplant_test";
export const TEST_BOT_TOKEN = "123456:E2E-TEST-TOKEN";
export const ADMIN_PASSWORD = "e2e-admin-password";

const serverEnv = {
  DATABASE_URL: TEST_DB,
  ADMIN_PASSWORD,
  AUTH_SECRET: "e2e-secret-0123456789abcdef0123456789abcdef",
  LLM_PROVIDER: "mock",
  KB_MATCH_THRESHOLD: "0.6",
  TELEGRAM_BOT_TOKEN: TEST_BOT_TOKEN,
  TELEGRAM_ADMIN_CHAT_ID: "",
  TELEGRAM_WEBHOOK_SECRET: "e2e-webhook-secret",
  NEXT_PUBLIC_SITE_URL: `http://localhost:${PORT}`,
};

export default defineConfig({
  testDir: "tests/e2e",
  fullyParallel: false,
  workers: 1,
  retries: process.env.CI ? 1 : 0,
  reporter: [["list"], ["html", { open: "never" }]],
  use: {
    baseURL: `http://localhost:${PORT}`,
    locale: "ru-RU",
    timezoneId: "Asia/Tashkent",
    trace: "retain-on-failure",
    screenshot: "only-on-failure",
    launchOptions: process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : {},
  },
  projects: [
    {
      name: "desktop",
      use: { ...devices["Desktop Chrome"], viewport: { width: 1440, height: 900 } },
      grepInvert: /@mobile/,
    },
    { name: "mobile", use: { ...devices["Pixel 7"] }, grep: /@mobile/ },
  ],
  webServer: {
    // Fresh schema and seed first: the build prerenders pages from the database.
    command: `npx tsx scripts/db.mts reset && npx tsx scripts/db.mts setup && npx next build && npx next start -p ${PORT}`,
    url: `http://localhost:${PORT}`,
    timeout: 240_000,
    reuseExistingServer: !process.env.CI,
    env: serverEnv,
  },
});

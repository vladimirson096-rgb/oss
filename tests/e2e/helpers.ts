import { createHmac } from "node:crypto";
import { expect, type Page } from "@playwright/test";
import { ADMIN_PASSWORD, TEST_BOT_TOKEN } from "../../playwright.config";

export async function gotoReady(page: Page, url: string) {
  await page.goto(url);
  await page.locator("html[data-hydrated]").waitFor({ state: "attached" });
}

export async function loginAdmin(page: Page) {
  await gotoReady(page, "/admin/login");
  await page.getByLabel("Пароль").fill(ADMIN_PASSWORD);
  await page.getByRole("button", { name: "Войти" }).click();
  await expect(page.getByRole("heading", { name: "Сводка" })).toBeVisible();
  await page.locator("html[data-hydrated]").waitFor({ state: "attached" });
}

export function signedInitData(user = { id: 777, first_name: "Азиз", username: "aziz_dent" }) {
  const fields: Record<string, string> = {
    auth_date: String(Math.floor(Date.now() / 1000)),
    query_id: "AAE2E",
    user: JSON.stringify(user),
  };
  const dcs = Object.keys(fields)
    .sort()
    .map((k) => `${k}=${fields[k]}`)
    .join("\n");
  const secret = createHmac("sha256", "WebAppData").update(TEST_BOT_TOKEN).digest();
  const hash = createHmac("sha256", secret).update(dcs).digest("hex");
  return new URLSearchParams({ ...fields, hash }).toString();
}

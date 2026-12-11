import { expect, test } from "@playwright/test";
import { gotoReady, loginAdmin, signedInitData } from "./helpers";

test("Mini App renders the catalog and opens the order form", async ({ page }) => {
  await gotoReady(page, "/tg");
  await expect(page.getByRole("tab", { name: "Каталог" })).toHaveAttribute("aria-selected", "true");
  await page.getByRole("button", { name: /DP Conical 4\.0/ }).click();
  await page.getByRole("button", { name: "Заказать" }).click();
  await expect(page.getByRole("tab", { name: "Заявка" })).toHaveAttribute("aria-selected", "true");
  await expect(page.getByLabel("Товар")).toHaveValue("dp-conical-40");
});

test("signed Mini App lead is accepted and attributed to the Telegram user", async ({ request, page }) => {
  const res = await request.post("/api/leads", {
    data: {
      name: "Доктор Азиз",
      phone: "+998 (93) 555-44-33",
      product: "surgical-kit-dp",
      channel: "telegram",
      initData: signedInitData(),
    },
  });
  expect(res.status()).toBe(201);

  await loginAdmin(page);
  await gotoReady(page, "/admin/leads");
  const lead = page.getByTestId("leads-list").locator(":scope > li", { hasText: "Доктор Азиз" });
  await expect(lead).toContainText("Mini App");
  await expect(lead).toContainText("@aziz_dent");
  await expect(lead).toContainText("Хирургический набор DP Conical");
});

test("unsigned Mini App lead is rejected", async ({ request }) => {
  const res = await request.post("/api/leads", {
    data: {
      name: "Подделка",
      phone: "+998 (93) 555-44-33",
      channel: "telegram",
      initData: "user=%7B%7D&hash=00",
    },
  });
  expect(res.status()).toBe(401);
});

test("webhook requires the secret header", async ({ request }) => {
  const bad = await request.post("/api/telegram/webhook", {
    data: { message: { chat: { id: 1, type: "private" }, text: "/start" } },
  });
  expect(bad.status()).toBe(403);
  const ok = await request.post("/api/telegram/webhook", {
    headers: { "x-telegram-bot-api-secret-token": "e2e-webhook-secret" },
    data: {},
  });
  expect(ok.status()).toBe(200);
});

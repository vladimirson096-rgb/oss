import { expect, test } from "@playwright/test";
import { gotoReady, loginAdmin } from "./helpers";

test.describe.configure({ mode: "serial" });

const NEW_QUESTION = "Есть ли у вас пьезохирургический аппарат?";

test("answers from the knowledge base first", async ({ page }) => {
  await gotoReady(page, "/");
  await page.getByTestId("assistant-toggle").click();
  const panel = page.getByRole("dialog", { name: "AI-ассистент Dentaplant" });
  await panel.getByRole("button", { name: "Какая гарантия на импланты?" }).click();
  await expect(panel.locator('[data-role="assistant"]').last()).toContainText("пожизненная гарантия");
  await expect(panel.getByText("Ответ сгенерирован AI")).toHaveCount(0);
});

test("unknown question goes to the agent and is stored as unverified", async ({ page }) => {
  await gotoReady(page, "/");
  await page.getByTestId("assistant-toggle").click();
  const panel = page.getByRole("dialog", { name: "AI-ассистент Dentaplant" });
  await panel.getByLabel("Ваш вопрос").fill(NEW_QUESTION);
  await panel.getByRole("button", { name: "Отправить вопрос" }).click();
  await expect(panel.locator('[data-role="assistant"]').last()).toContainText("Тестовый ответ ассистента");
  await expect(panel.getByText("Ответ сгенерирован AI")).toBeVisible();

  await loginAdmin(page);
  await gotoReady(page, "/admin/kb?filter=unverified");
  const entry = page.getByTestId("kb-list").locator("li", { hasText: NEW_QUESTION });
  await expect(entry).toContainText("Ждёт проверки");
  await expect(entry).toContainText("AI");
});

test("manager edits the logged message and the assistant reuses the corrected answer", async ({ page }) => {
  await loginAdmin(page);
  await gotoReady(page, "/admin/messages");
  const row = page.getByTestId("messages-list").locator("li", { hasText: NEW_QUESTION }).first();
  await row.getByRole("button", { name: "Изменить" }).click();
  await row
    .getByRole("textbox", { name: "Ответ" })
    .fill("Да, пьезохирургический аппарат DP-Piezo есть на складе, цена 27 000 000 сум.");
  await expect(row.getByLabel(/Обновить ответ в базе знаний/)).toBeChecked();
  await row.getByRole("button", { name: "Сохранить" }).click();
  await expect(page.getByText("Сообщение и запись в базе знаний обновлены.")).toBeVisible();
  await expect(row).toContainText("DP-Piezo");

  // Same question again: strong match, stored answer, no AI note.
  await gotoReady(page, "/");
  await page.evaluate(() => sessionStorage.clear());
  await page.getByTestId("assistant-toggle").click();
  const panel = page.getByRole("dialog", { name: "AI-ассистент Dentaplant" });
  await panel.getByLabel("Ваш вопрос").fill(NEW_QUESTION);
  await panel.getByLabel("Ваш вопрос").press("Enter");
  await expect(panel.locator('[data-role="assistant"]').last()).toContainText("DP-Piezo");
  await expect(panel.getByText("Ответ сгенерирован AI")).toHaveCount(0);
});

test("manager deletes a message", async ({ page }) => {
  await loginAdmin(page);
  await gotoReady(page, "/admin/messages");
  const list = page.getByTestId("messages-list");
  const before = await list.locator(":scope > li").count();
  const row = list.locator(":scope > li").first();
  await row.getByRole("button", { name: "Удалить" }).click();
  await row.getByRole("button", { name: "Точно удалить?" }).click();
  await expect(list.locator(":scope > li")).toHaveCount(before - 1);
});

test("API rejects bad input", async ({ request }) => {
  const short = await request.post("/api/assistant", { data: { sessionId: "e2e-session", message: "a" } });
  expect(short.status()).toBe(400);
  const long = await request.post("/api/assistant", {
    data: { sessionId: "e2e-session", message: "x".repeat(501) },
  });
  expect(long.status()).toBe(400);
});

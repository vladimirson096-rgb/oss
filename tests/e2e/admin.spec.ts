import { expect, test } from "@playwright/test";
import { gotoReady, loginAdmin } from "./helpers";

test.describe.configure({ mode: "serial" });

test("admin is protected and rejects a wrong password", async ({ page }) => {
  await gotoReady(page, "/admin/kb");
  await expect(page).toHaveURL(/\/admin\/login$/);
  await page.getByLabel("Пароль").fill("wrong");
  await page.getByRole("button", { name: "Войти" }).click();
  await expect(page.getByText("Неверный пароль.")).toBeVisible();
});

test("content edits are published to the site", async ({ page }) => {
  await loginAdmin(page);
  await gotoReady(page, "/admin/content");
  await page.getByLabel("Заголовок", { exact: true }).fill("Импланты и оборудование для клиник Узбекистана");
  await page.getByLabel("Телефон").fill("+998 (71) 200-60-60");
  await page.getByRole("button", { name: "Сохранить и опубликовать" }).click();
  await expect(page.getByText("Контент сохранён и опубликован.")).toBeVisible();

  await gotoReady(page, "/");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(
    "Импланты и оборудование для клиник Узбекистана",
  );
  await expect(page.getByRole("banner").getByRole("link", { name: "+998 (71) 200-60-60" })).toBeVisible();
});

test("content form rejects a non-Uzbek phone", async ({ page }) => {
  await loginAdmin(page);
  await gotoReady(page, "/admin/content");
  await page.getByLabel("Телефон").fill("+7 912 345 67 89");
  await page.getByRole("button", { name: "Сохранить и опубликовать" }).click();
  await expect(page.getByText(/Телефон в формате/)).toBeVisible();
});

test("product create, price with spaces, delete", async ({ page }) => {
  await loginAdmin(page);
  await gotoReady(page, "/admin/products");
  await page.getByRole("button", { name: "Добавить товар" }).first().click();
  const form = page.locator("form", { has: page.getByRole("button", { name: "Добавить товар" }) }).last();
  await form.getByLabel("Название", { exact: true }).fill("Пьезохирургический аппарат DP-Piezo");
  await form.getByLabel("Slug").fill("piezo-dp");
  await form.getByLabel("Категория").selectOption("equipment");
  await form.getByLabel("Цена, сум").fill("27 000 000");
  await form.getByLabel("Характеристики").fill("Мощность: 40 Вт\nНасадки: 6 шт.");
  await form.getByRole("button", { name: "Добавить товар" }).click();
  await expect(page.getByText("Пьезохирургический аппарат DP-Piezo")).toBeVisible();

  await gotoReady(page, "/");
  await page.locator("#catalog").scrollIntoViewIfNeeded();
  await page.getByRole("tab", { name: "Оборудование" }).click();
  await expect(page.getByRole("button", { name: /DP-Piezo/ })).toContainText("27 000 000 сум");

  await gotoReady(page, "/admin/products");
  const row = page.locator("li", { hasText: "DP-Piezo" }).first();
  await row.getByRole("button", { name: "Удалить" }).click();
  await row.getByRole("button", { name: "Точно удалить?" }).click();
  await expect(page.getByText("Пьезохирургический аппарат DP-Piezo")).toHaveCount(0);
});

test("knowledge base: add entry shown in FAQ, then delete", async ({ page }) => {
  await loginAdmin(page);
  await gotoReady(page, "/admin/kb");
  await page.getByRole("button", { name: "Добавить вопрос и ответ" }).click();
  await page.getByLabel("Вопрос").first().fill("Работаете ли вы в воскресенье?");
  await page
    .getByLabel("Ответ")
    .first()
    .fill("Нет, воскресенье выходной. Заявки из Telegram обрабатываем в понедельник утром.");
  await page.getByLabel("Показывать в FAQ на сайте").first().check();
  await page.getByRole("button", { name: "Добавить запись" }).click();
  await expect(page.getByText("Запись добавлена в базу знаний.")).toBeVisible();

  await gotoReady(page, "/#faq");
  await expect(page.getByRole("button", { name: "Работаете ли вы в воскресенье?" })).toBeVisible();

  await gotoReady(page, "/admin/kb?q=воскресенье");
  const row = page.getByTestId("kb-list").locator(":scope > li").first();
  await row.getByRole("button", { name: "Удалить" }).click();
  await row.getByRole("button", { name: "Точно удалить?" }).click();
  await expect(page.getByText("Записей по этому фильтру нет.")).toBeVisible();
});

test("leads list shows site lead and status can change", async ({ page, request }) => {
  const res = await request.post("/api/leads", {
    data: {
      name: "Клиника Тест Смайл",
      phone: "901234567",
      message: "Счёт на 10 имплантов",
      product: "dp-conical-40",
    },
  });
  expect(res.status()).toBe(201);
  await loginAdmin(page);
  await gotoReady(page, "/admin/leads");
  const lead = page.getByTestId("leads-list").locator(":scope > li", { hasText: "Клиника Тест Смайл" });
  await expect(lead).toContainText("+998 (90) 123-45-67");
  await expect(lead).toContainText("Товар: DP Conical 4.0");
  await lead.getByLabel("Статус").selectOption("in_progress");
  await lead.getByRole("button", { name: "Сохранить" }).click();
  await expect(page.getByText("Клиника Тест Смайл")).toBeVisible();
  await gotoReady(page, "/admin/leads?status=in_progress");
  await expect(page.getByText("Клиника Тест Смайл")).toBeVisible();
});

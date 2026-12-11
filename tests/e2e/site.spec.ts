import { expect, test } from "@playwright/test";
import { gotoReady } from "./helpers";

test.describe("public site", () => {
  test("hero, catalog prices in UZS and diameter colour coding", async ({ page }) => {
    await gotoReady(page, "/");
    await expect(page.getByRole("heading", { level: 1 })).toContainText("Импланты и оборудование");
    await expect(page.getByRole("img", { name: /имплант диаметром 4 мм/ })).toBeVisible();

    const rows = page.locator("#catalog-panel tbody tr");
    await expect(rows).toHaveCount(5);
    await expect(rows.first()).toContainText("1 150 000 сум");
    await expect(rows.first()).toContainText("Ø 3.5");
  });

  test("torque gauge fills while scrolling through the hero", async ({ page }) => {
    await gotoReady(page, "/");
    const torque = page.locator("[data-torque-value]");
    await expect(torque).toHaveText("0");
    await page.mouse.wheel(0, 1400);
    await expect(torque).toHaveText("35", { timeout: 5000 });
  });

  test("catalog tabs and product modal preselect the lead form", async ({ page }) => {
    await gotoReady(page, "/");
    await page.locator("#catalog").scrollIntoViewIfNeeded();
    await page.getByRole("tab", { name: "Оборудование" }).click();
    await expect(page.getByRole("tab", { name: "Оборудование" })).toHaveAttribute("aria-selected", "true");
    await page.getByRole("button", { name: /Автоклав класса B/ }).click();

    const dialog = page.getByRole("dialog");
    await expect(dialog).toContainText("42 500 000 сум");
    await expect(dialog).toContainText("Объём камеры");
    await dialog.getByRole("button", { name: "Запросить счёт" }).click();
    await expect(dialog).toBeHidden();
    await expect(page.getByLabel("Товар")).toHaveValue("autoclave-b23");
  });

  test("lead form validates +998 numbers and submits", async ({ page }) => {
    await gotoReady(page, "/#contact");
    const phone = page.getByLabel("Телефон");
    await page.getByLabel("Имя или название клиники").fill("Клиника Тест Смайл");
    await phone.pressSequentially("1112233");
    await phone.blur();
    await expect(page.getByText("Номер должен содержать код оператора")).toBeVisible();

    await phone.fill("");
    await phone.pressSequentially("901234567");
    await expect(phone).toHaveValue("+998 (90) 123-45-67");
    await page.getByLabel("Комментарий").fill("10 шт. DP Conical 4.0 × 10");
    await page.getByRole("button", { name: "Отправить заявку" }).click();
    await expect(page.getByText("Заявка отправлена")).toBeVisible();
    await expect(page.getByText("+998 (90) 123-45-67")).toBeVisible();
  });

  test("mobile layout keeps the assistant button reachable @mobile", async ({ page }) => {
    await gotoReady(page, "/");
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    await page.getByRole("button", { name: "Открыть меню" }).click();
    await page
      .getByRole("navigation", { name: "Мобильная навигация" })
      .getByRole("link", { name: "Каталог" })
      .click();
    await page.getByTestId("assistant-toggle").click();
    await expect(page.getByRole("dialog", { name: "AI-ассистент Dentaplant" })).toBeVisible();
  });
});

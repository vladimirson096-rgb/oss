import { expect, test } from "@playwright/test";
import { gotoReady } from "./helpers";

test.describe("public site", () => {
  test("hero, catalog prices in UZS and diameter colour coding", async ({ page }) => {
    await gotoReady(page, "/");
    await expect(page.getByRole("heading", { level: 1 })).toContainText("Osstem Implant");
    await expect(page.getByRole("img", { name: /имплант диаметром 4 мм/ })).toBeVisible();

    const rows = page.locator("#catalog-panel tbody tr");
    await expect(rows).toHaveCount(5);
    await expect(rows.first()).toContainText("1 150 000 сум");
    await expect(rows.first()).toContainText("Ø 3.5");
  });

  test("hero video is muted, looping and can be paused", async ({ page }) => {
    await gotoReady(page, "/");
    const video = page.locator("#top video");
    await expect(video).toHaveAttribute("src", "/video/osstem-commercial.mp4");
    expect(await video.evaluate((v: HTMLVideoElement) => v.muted && v.loop)).toBe(true);
    // Open-source Chromium ships without H.264; playback is only checked where the codec exists.
    const h264 = await video.evaluate((v: HTMLVideoElement) =>
      v.canPlayType('video/mp4; codecs="avc1.4D401F"'),
    );
    test.skip(!h264, "browser has no H.264 decoder");
    const toggle = page.getByTestId("hero-video-toggle");
    await expect(toggle).toHaveAttribute("aria-label", "Остановить видео");
    await toggle.click();
    await expect(toggle).toHaveAttribute("aria-label", "Запустить видео");
    expect(await video.evaluate((v: HTMLVideoElement) => v.paused)).toBe(true);
  });

  test("served video file has no audio track", async ({ request }) => {
    const res = await request.get("/video/osstem-commercial.mp4");
    expect(res.status()).toBe(200);
    const body = await res.body();
    // An AAC track would carry an "mp4a" sample entry.
    expect(body.includes(Buffer.from("mp4a"))).toBe(false);
    expect(body.includes(Buffer.from("avc1"))).toBe(true);
  });

  test("torque gauge fills while scrolling through the implant section", async ({ page }) => {
    await gotoReady(page, "/");
    const torque = page.locator("[data-torque-value]");
    await expect(torque).toHaveText("0");
    await page.locator("#technology").scrollIntoViewIfNeeded();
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

  test("Telegram Mini App section links to the bot and shows a QR code", async ({ page }) => {
    await gotoReady(page, "/");
    const link = page.getByTestId("telegram-app-link");
    await expect(link).toHaveAttribute("href", "https://t.me/Osstem_Tashkent_bot?startapp=site");
    await expect(page.getByRole("img", { name: /QR-код для открытия бота/ })).toBeVisible();
    await expect(page.getByTestId("telegram-web-fallback")).toHaveAttribute("href", "/tg?lang=ru");
    await expect(page.getByRole("banner").getByRole("link", { name: "Mini App" })).toHaveAttribute(
      "href",
      "https://t.me/Osstem_Tashkent_bot?startapp=header",
    );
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
      .getByRole("link", { name: "Каталог", exact: true })
      .click();
    await page.getByTestId("assistant-toggle").click();
    await expect(page.getByRole("dialog", { name: "AI-ассистент Osstem" })).toBeVisible();
  });
});

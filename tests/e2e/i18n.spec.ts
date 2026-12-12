import { expect, test } from "@playwright/test";
import { gotoReady, loginAdmin } from "./helpers";

test.describe("languages", () => {
  test("Uzbek version with translated catalog, prices and FAQ", async ({ page }) => {
    await gotoReady(page, "/uz");
    await expect(page.locator("html")).toHaveAttribute("lang", "uz-Latn");
    await expect(page.getByRole("heading", { level: 1 })).toContainText("Oʻzbekistonda");
    await expect(page.locator("#catalog-panel tbody tr").first()).toContainText("1 150 000 soʻm");
    await expect(page.locator("#catalog-panel tbody tr").first()).toContainText("8, 10, 11.5, 13 mm");
    await expect(page.locator("#faq")).toContainText("Implant qancha turadi?");

    await page.getByRole("tab", { name: "Uskunalar" }).click();
    await expect(page.locator("#catalog-panel")).toContainText("DP-U5 stomatologik qurilmasi");
  });

  test("language switcher is remembered for the root URL", async ({ page }) => {
    await gotoReady(page, "/");
    await expect(page.locator("html")).toHaveAttribute("lang", "ru");
    await page.getByTestId("lang-uz").first().click();
    await expect(page).toHaveURL(/\/uz$/);
    await gotoReady(page, "/");
    await expect(page).toHaveURL(/\/uz$/);
    await page.getByTestId("lang-ru").first().click();
    await expect(page).toHaveURL(/\/$/);
    await expect(page.locator("html")).toHaveAttribute("lang", "ru");
  });

  test("root follows Accept-Language on the first visit, /ru redirects to /", async ({
    browser,
    request,
  }) => {
    const ctx = await browser.newContext({ locale: "uz-UZ" });
    const page = await ctx.newPage();
    await page.goto("/");
    await expect(page).toHaveURL(/\/uz$/);
    await ctx.close();

    const res = await request.get("/ru", { maxRedirects: 0 });
    expect(res.status()).toBe(308);
    expect(res.headers().location).toMatch(/\/$/);
    expect((await request.get("/en")).status()).toBe(404);
  });

  test("hreflang alternates point to both versions", async ({ page }) => {
    await gotoReady(page, "/uz");
    const alt = page.locator('link[rel="alternate"][hreflang]');
    await expect(alt).toHaveCount(3);
    await expect(page.locator('link[rel="alternate"][hreflang="uz-Latn"]')).toHaveAttribute("href", /\/uz$/);
  });

  test("assistant answers from the Uzbek knowledge base and a lead keeps its language", async ({
    page,
    request,
  }) => {
    const res = await request.post("/api/assistant", {
      data: { sessionId: "e2e-uz-session", message: "Implant qancha turadi?", lang: "uz" },
    });
    expect(res.ok()).toBe(true);
    const body = await res.json();
    expect(body.source).toBe("kb");
    expect(body.answer).toContain("soʻm");

    // A Russian question on the Uzbek site is answered from the Russian entries.
    const ru = await (
      await request.post("/api/assistant", {
        data: { sessionId: "e2e-uz-session", message: "Какая гарантия на импланты?", lang: "uz" },
      })
    ).json();
    expect(ru.source).toBe("kb");
    expect(ru.answer).toContain("пожизненная");

    // Own client address, so the per-IP lead limit of the other specs is not shared.
    const headers = { "x-forwarded-for": "10.20.30.40" };
    const bad = await request.post("/api/leads", { headers, data: { name: "A", phone: "1", lang: "uz" } });
    expect(bad.status()).toBe(400);
    expect((await bad.json()).error).toBe("Ismingizni kiriting.");

    const lead = await request.post("/api/leads", {
      headers,
      data: { name: "Dilshod", phone: "+998 90 111 22 33", message: "uz lead", lang: "uz" },
    });
    expect(lead.status()).toBe(201);

    await loginAdmin(page);
    await page.goto("/admin/leads");
    await expect(page.locator("li", { hasText: "Dilshod" }).first()).toContainText("UZ");
  });

  test("admin edits Uzbek content without touching Russian", async ({ page }) => {
    await loginAdmin(page);
    await page.goto("/admin/content?lang=uz");
    await page.locator("html[data-hydrated]").waitFor({ state: "attached" });
    await expect(page.getByLabel("Телефон")).toHaveCount(0);
    await page.getByLabel("Заголовок", { exact: true }).fill("Osstem implantlari Toshkentda");
    await page.getByRole("button", { name: "Сохранить и опубликовать" }).click();
    await expect(page.getByText("Контент (UZ) сохранён")).toBeVisible();

    await gotoReady(page, "/uz");
    await expect(page.getByRole("heading", { level: 1 })).toContainText("Osstem implantlari Toshkentda");
    await gotoReady(page, "/");
    await expect(page.getByRole("heading", { level: 1 })).not.toContainText("Toshkentda");
    await expect(page.locator("html")).toHaveAttribute("lang", "ru");
  });

  test("Mini App follows ?lang and switches language in place", async ({ page }) => {
    await gotoReady(page, "/tg?lang=uz");
    await expect(page.getByRole("tab", { name: "Implantlar" })).toBeVisible();
    await expect(page.getByText("soʻm").first()).toBeVisible();
    await expect(page.getByText("Omborga ariza qoldirish")).toBeVisible();
    await page.getByTestId("tg-lang-ru").click();
    await expect(page.getByRole("tab", { name: "Импланты" })).toBeVisible();
    await expect(page.getByText("Открыть заявку на склад")).toBeVisible();
  });
});

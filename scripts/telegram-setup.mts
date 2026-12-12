// Registers the webhook, commands and the Mini App menu button.
// Usage: npx tsx scripts/telegram-setup.mts   (needs TELEGRAM_BOT_TOKEN, TELEGRAM_WEBHOOK_SECRET, NEXT_PUBLIC_SITE_URL)
import { config } from "dotenv";

config({ path: ".env.local" });
config();

const token = process.env.TELEGRAM_BOT_TOKEN;
const secret = process.env.TELEGRAM_WEBHOOK_SECRET;
const site = process.env.NEXT_PUBLIC_SITE_URL;
if (!token || !secret || !site?.startsWith("https://")) {
  console.error("Set TELEGRAM_BOT_TOKEN, TELEGRAM_WEBHOOK_SECRET and an https NEXT_PUBLIC_SITE_URL");
  process.exit(1);
}

async function call(method: string, body: unknown) {
  const res = await fetch(`https://api.telegram.org/bot${token}/${method}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  const data = await res.json();
  console.log(method, data.ok ? "ok" : data.description);
  if (!data.ok) process.exitCode = 1;
}

await call("setWebhook", {
  url: `${site}/api/telegram/webhook`,
  secret_token: secret,
  allowed_updates: ["message"],
  drop_pending_updates: true,
});
// Telegram shows the commands and descriptions in the user's app language; Russian is the default.
const TEXTS = {
  ru: {
    start: "Открыть каталог",
    chatid: "Показать ID чата",
    short: "Импланты Osstem и оборудование со склада в Ташкенте. Цены в сумах.",
  },
  uz: {
    start: "Katalogni ochish",
    chatid: "Chat ID sini koʻrsatish",
    short: "Osstem implantlari va uskunalari Toshkentdagi ombordan. Narxlar soʻmda.",
  },
};
for (const [lang, t] of Object.entries(TEXTS)) {
  const language_code = lang === "ru" ? undefined : lang;
  await call("setMyCommands", {
    commands: [
      { command: "start", description: t.start },
      { command: "chatid", description: t.chatid },
    ],
    ...(language_code ? { language_code } : {}),
  });
  await call("setMyShortDescription", {
    short_description: t.short,
    ...(language_code ? { language_code } : {}),
  });
}
await call("setChatMenuButton", {
  menu_button: { type: "web_app", text: "Каталог", web_app: { url: `${site}/tg` } },
});

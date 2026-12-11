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
await call("setMyCommands", {
  commands: [
    { command: "start", description: "Открыть каталог" },
    { command: "chatid", description: "Показать ID чата" },
  ],
});
await call("setChatMenuButton", {
  menu_button: { type: "web_app", text: "Каталог", web_app: { url: `${site}/tg` } },
});

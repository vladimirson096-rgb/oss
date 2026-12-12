import { after } from "next/server";
import { timingSafeEqual } from "node:crypto";
import { answerQuestion, logExchange } from "@/lib/assistant/assistant";
import { tgApi } from "@/lib/telegram";
import { getDict, isLang, type Lang } from "@/i18n";

type Update = {
  message?: {
    chat: { id: number; type: string };
    from?: { id: number; first_name?: string; language_code?: string };
    text?: string;
  };
};

function secretOk(req: Request) {
  const expected = process.env.TELEGRAM_WEBHOOK_SECRET ?? "";
  const got = req.headers.get("x-telegram-bot-api-secret-token") ?? "";
  if (!expected || got.length !== expected.length) return false;
  return timingSafeEqual(Buffer.from(got), Buffer.from(expected));
}

function miniAppButton(lang: Lang) {
  const site = process.env.NEXT_PUBLIC_SITE_URL;
  if (!site?.startsWith("https://")) return undefined;
  return { inline_keyboard: [[{ text: getDict(lang).bot.openCatalog, web_app: { url: `${site}/tg` } }]] };
}

/** The Telegram app language, if we support it; Russian otherwise. */
function userLang(code?: string): Lang {
  const base = code?.toLowerCase().split("-")[0];
  return isLang(base) ? base : "ru";
}

async function handle(update: Update) {
  const msg = update.message;
  if (!msg?.text) return;
  const chatId = msg.chat.id;
  const text = msg.text.trim();
  const lang = userLang(msg.from?.language_code);

  if (text.startsWith("/start")) {
    await tgApi("sendMessage", {
      chat_id: chatId,
      text: getDict(lang).bot.start,
      reply_markup: miniAppButton(lang),
    });
    return;
  }
  if (text.startsWith("/chatid")) {
    await tgApi("sendMessage", { chat_id: chatId, text: `ID этого чата: ${chatId}` });
    return;
  }
  if (text.startsWith("/")) return;
  if (msg.chat.type !== "private") return;

  await tgApi("sendChatAction", { chat_id: chatId, action: "typing" }).catch(() => {});
  const question = text.slice(0, 500);
  const reply = await answerQuestion(question, lang);
  await logExchange({ sessionId: `tg-${chatId}`, question, reply, channel: "telegram" });
  await tgApi("sendMessage", {
    chat_id: chatId,
    text: reply.answer,
    reply_markup: miniAppButton(reply.lang),
  });
}

export async function POST(req: Request) {
  if (!secretOk(req)) return new Response("forbidden", { status: 403 });
  const update = (await req.json().catch(() => null)) as Update | null;
  // Reply 200 at once so Telegram doesn't retry; the work continues after the response.
  if (update) after(() => handle(update).catch((e) => console.error("[telegram] update failed:", e)));
  return Response.json({ ok: true });
}

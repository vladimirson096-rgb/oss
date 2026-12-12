import { after } from "next/server";
import { timingSafeEqual } from "node:crypto";
import { answerQuestion, logExchange } from "@/lib/assistant/assistant";
import { tgApi } from "@/lib/telegram";

type Update = {
  message?: {
    chat: { id: number; type: string };
    from?: { id: number; first_name?: string };
    text?: string;
  };
};

function secretOk(req: Request) {
  const expected = process.env.TELEGRAM_WEBHOOK_SECRET ?? "";
  const got = req.headers.get("x-telegram-bot-api-secret-token") ?? "";
  if (!expected || got.length !== expected.length) return false;
  return timingSafeEqual(Buffer.from(got), Buffer.from(expected));
}

function miniAppButton() {
  const site = process.env.NEXT_PUBLIC_SITE_URL;
  if (!site?.startsWith("https://")) return undefined;
  return { inline_keyboard: [[{ text: "Открыть каталог", web_app: { url: `${site}/tg` } }]] };
}

async function handle(update: Update) {
  const msg = update.message;
  if (!msg?.text) return;
  const chatId = msg.chat.id;
  const text = msg.text.trim();

  if (text.startsWith("/start")) {
    await tgApi("sendMessage", {
      chat_id: chatId,
      text:
        "Здравствуйте! Это представительство Osstem Implant в Ташкенте: импланты, инструменты и оборудование со склада.\n\n" +
        "Откройте каталог кнопкой ниже или задайте вопрос прямо здесь, ассистент ответит.",
      reply_markup: miniAppButton(),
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
  const reply = await answerQuestion(question);
  await logExchange({ sessionId: `tg-${chatId}`, question, reply, channel: "telegram" });
  await tgApi("sendMessage", { chat_id: chatId, text: reply.answer, reply_markup: miniAppButton() });
}

export async function POST(req: Request) {
  if (!secretOk(req)) return new Response("forbidden", { status: 403 });
  const update = (await req.json().catch(() => null)) as Update | null;
  // Reply 200 at once so Telegram doesn't retry; the work continues after the response.
  if (update) after(() => handle(update).catch((e) => console.error("[telegram] update failed:", e)));
  return Response.json({ ok: true });
}

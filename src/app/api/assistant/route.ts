import { z } from "zod";
import { answerQuestion, logExchange } from "@/lib/assistant/assistant";
import { clientIp, rateLimit } from "@/lib/rate-limit";
import { verifyInitData } from "@/lib/telegram";

const bodySchema = z.object({
  sessionId: z.string().min(6).max(64),
  message: z.string().trim().min(2, "Вопрос слишком короткий.").max(500, "Вопрос длиннее 500 символов."),
  channel: z.enum(["web", "telegram"]).default("web"),
  initData: z.string().max(4096).optional(),
});

export async function POST(req: Request) {
  if (!rateLimit(`assistant:${clientIp(req)}`, 20, 60_000)) {
    return Response.json({ error: "Слишком много вопросов подряд. Подождите минуту." }, { status: 429 });
  }
  const parsed = bodySchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) {
    return Response.json({ error: parsed.error.issues[0]?.message ?? "Неверный запрос." }, { status: 400 });
  }
  const { sessionId, message, initData } = parsed.data;

  // A message counts as Telegram only with a valid Mini App signature.
  let channel: "web" | "telegram" = "web";
  if (parsed.data.channel === "telegram" && initData) {
    const user = verifyInitData(initData, process.env.TELEGRAM_BOT_TOKEN ?? "");
    if (user) channel = "telegram";
  }

  const reply = await answerQuestion(message);
  await logExchange({ sessionId, question: message, reply, channel }).catch((e) =>
    console.error("[assistant] log failed:", e),
  );
  return Response.json({ answer: reply.answer, source: reply.source });
}

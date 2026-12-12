import "server-only";
import { eq, sql } from "drizzle-orm";
import { getProducts, getSiteContent } from "@/lib/data";
import { db, schema } from "@/lib/db/client";
import { formatUzPhone, formatUzs } from "@/lib/format";
import type { AssistantSource } from "@/lib/types";
import { DEFAULT_LANG, getDict, type Lang } from "@/i18n";
import { searchKb, type KbCandidate } from "./kb-search";
import { detectQuestionLang } from "./lang";
import { runAgent } from "./llm";

export function directThreshold() {
  const v = Number(process.env.KB_MATCH_THRESHOLD);
  return Number.isFinite(v) && v > 0 && v <= 1 ? v : 0.6;
}

export async function buildSystemPrompt(lang: Lang = DEFAULT_LANG): Promise<string> {
  const [content, products] = await Promise.all([getSiteContent(lang), getProducts(lang)]);
  const t = getDict(lang);
  const catalog = products
    .map(
      (p) =>
        `- ${p.name} | ${t.catalog.categories[p.category]} | ${formatUzs(p.priceUzs, lang)} | ${
          p.inStock ? t.stock.inStock : t.stock.onOrder
        } | ${Object.entries(p.specs)
          .map(([k, v]) => `${k}: ${v}`)
          .join("; ")}`,
    )
    .join("\n");

  return `Ты ассистент представительства Osstem Implant в Ташкенте. Представительство продаёт дентальные импланты, хирургические инструменты и стоматологическое оборудование клиникам и врачам Узбекистана.

Правила:
1. Отвечай на языке: ${t.promptLanguage}. Коротко, 1–4 предложения, простым текстом без markdown.
2. Используй только факты из каталога и базы знаний ниже. Не придумывай цены, сроки, скидки и характеристики.
3. Цены пиши в сумах в формате «${formatUzs(1_150_000, lang)}».
4. Если данных нет, скажи, что менеджер уточнит, и дай телефон ${formatUzPhone(content.phone)}.
5. Не ставь диагнозы и не давай клинических рекомендаций пациентам. Предложи обратиться к врачу.

Формат ответа строго JSON: {"match_id": number|null, "answer": string|null, "store": boolean}
- match_id ставь, только если запись базы знаний полностью отвечает именно на этот вопрос: тот же товар или услуга и тот же смысл. Общие слова вроде «сколько стоит» или «есть ли» не делают записи подходящими. Тогда answer = null.
- Если вопрос о другом товаре, услуге или условии, match_id = null и в answer твой ответ по каталогу. В сомнительных случаях отвечай сам.
- store = false для приветствий, благодарностей и вопросов не о компании и её товарах. Иначе true.

Контакты: телефон ${formatUzPhone(content.phone)}, Telegram @${content.telegram}, адрес: ${content.address}, часы: ${content.hours}.

Каталог (название | категория | цена | наличие | характеристики):
${catalog}`;
}

export function buildPrompt(question: string, candidates: KbCandidate[]): string {
  const kb = candidates.length
    ? candidates
        .map((c) => `[id=${c.id} score=${c.score.toFixed(2)}] В: ${c.question}\nО: ${c.answer}`)
        .join("\n\n")
    : "нет похожих записей";
  return `База знаний, ближайшие записи:\n${kb}\n\nВОПРОС: ${question}`;
}

export type AssistantReply = {
  answer: string;
  source: AssistantSource;
  kbEntryId: number | null;
  /** Language of the conversation: the question's own language, else the language of the page. */
  lang: Lang;
};

async function answerFromKb(c: { id: number; answer: string }, lang: Lang): Promise<AssistantReply> {
  await db()
    .update(schema.kbEntries)
    .set({ hits: sql`${schema.kbEntries.hits} + 1` })
    .where(eq(schema.kbEntries.id, c.id));
  return { answer: c.answer, source: "kb", kbEntryId: c.id, lang };
}

/**
 * 1. Strong lexical match in the KB: return the stored answer, no LLM call.
 * 2. Otherwise the agent either picks a KB entry by meaning or writes a new answer.
 *    New answers are stored in the KB as unverified for the manager to review.
 * 3. Both providers down: fallback text with the phone number.
 */
export async function answerQuestion(
  question: string,
  pageLang: Lang = DEFAULT_LANG,
): Promise<AssistantReply> {
  const lang = detectQuestionLang(question) ?? pageLang;
  const candidates = await searchKb(question, lang);
  const best = candidates[0];
  if (best && best.score >= directThreshold()) return answerFromKb(best, lang);

  try {
    const { decision } = await runAgent({
      system: await buildSystemPrompt(lang),
      prompt: buildPrompt(question, candidates),
    });

    if (decision.matchId != null) {
      const hit = candidates.find((c) => c.id === decision.matchId);
      if (hit) return answerFromKb(hit, lang);
    }
    if (!decision.answer) throw new Error("empty answer");

    let kbEntryId: number | null = null;
    if (decision.store) {
      const [row] = await db()
        .insert(schema.kbEntries)
        .values({
          question,
          answer: decision.answer,
          source: "ai",
          status: "unverified",
          showInFaq: false,
          locale: lang,
        })
        .returning({ id: schema.kbEntries.id });
      kbEntryId = row.id;
    }
    return { answer: decision.answer, source: "ai", kbEntryId, lang };
  } catch (e) {
    console.error("[assistant] agent failed:", e instanceof Error ? e.message : e);
    const content = await getSiteContent(lang);
    return {
      answer: getDict(lang).api.fallback(formatUzPhone(content.phone), content.telegram),
      source: "fallback",
      kbEntryId: null,
      lang,
    };
  }
}

export async function logExchange(input: {
  sessionId: string;
  question: string;
  reply: AssistantReply;
  channel: "web" | "telegram";
}) {
  await db().insert(schema.chatMessages).values({
    sessionId: input.sessionId,
    question: input.question,
    answer: input.reply.answer,
    source: input.reply.source,
    kbEntryId: input.reply.kbEntryId,
    channel: input.channel,
    locale: input.reply.lang,
  });
}

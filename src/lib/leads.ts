import "server-only";
import { eq } from "drizzle-orm";
import { db, schema } from "@/lib/db/client";
import { formatDateTime } from "@/lib/dates";
import { formatUzPhone, formatUzs } from "@/lib/format";
import { escapeHtml, tgApi } from "@/lib/telegram";

const LANG_NAME_RU: Record<string, string> = { ru: "русский", uz: "узбекский" };

export async function notifyLead(leadId: number): Promise<boolean> {
  const chatId = process.env.TELEGRAM_ADMIN_CHAT_ID;
  if (!chatId || !process.env.TELEGRAM_BOT_TOKEN) return false;

  const [row] = await db()
    .select({ lead: schema.leads, product: schema.products })
    .from(schema.leads)
    .leftJoin(schema.products, eq(schema.leads.productId, schema.products.id))
    .where(eq(schema.leads.id, leadId));
  if (!row) return false;
  const { lead, product } = row;

  const lines = [
    `<b>Новая заявка #${lead.id}</b> ${lead.channel === "telegram" ? "из Mini App" : "с сайта"}`,
    `Имя: ${escapeHtml(lead.name)}`,
    `Телефон: ${formatUzPhone(lead.phone)}`,
    product ? `Товар: ${escapeHtml(product.name)}, ${formatUzs(Number(product.priceUzs))}` : null,
    lead.message ? `Комментарий: ${escapeHtml(lead.message)}` : null,
    lead.telegramUser ? `Telegram: ${escapeHtml(lead.telegramUser)}` : null,
    lead.locale !== "ru" ? `Язык клиента: ${LANG_NAME_RU[lead.locale] ?? lead.locale}` : null,
    formatDateTime(lead.createdAt),
  ].filter(Boolean);

  const site = process.env.NEXT_PUBLIC_SITE_URL;
  await tgApi("sendMessage", {
    chat_id: chatId,
    text: lines.join("\n"),
    parse_mode: "HTML",
    ...(site?.startsWith("https://")
      ? { reply_markup: { inline_keyboard: [[{ text: "Открыть в админке", url: `${site}/admin/leads` }]] } }
      : {}),
  });
  await db().update(schema.leads).set({ telegramSent: true }).where(eq(schema.leads.id, lead.id));
  return true;
}

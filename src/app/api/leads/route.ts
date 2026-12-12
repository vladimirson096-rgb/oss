import { after } from "next/server";
import { eq } from "drizzle-orm";
import { z } from "zod";
import { getDict, toLang } from "@/i18n";
import { db, schema } from "@/lib/db/client";
import { normalizeUzPhone } from "@/lib/format";
import { notifyLead } from "@/lib/leads";
import { clientIp, rateLimit } from "@/lib/rate-limit";
import { displayTelegramUser, verifyInitData } from "@/lib/telegram";

function bodySchema(t: ReturnType<typeof getDict>) {
  return z.object({
    name: z.string().trim().min(2, t.api.name).max(120),
    phone: z.string().refine((v) => normalizeUzPhone(v) !== null, t.api.phone),
    message: z.string().trim().max(1000).default(""),
    product: z.string().max(60).nullish(),
    channel: z.enum(["web", "telegram"]).default("web"),
    initData: z.string().max(4096).optional(),
  });
}

export async function POST(req: Request) {
  const raw = (await req.json().catch(() => null)) as { lang?: unknown } | null;
  const lang = toLang(raw?.lang);
  const t = getDict(lang);
  if (!rateLimit(`lead:${clientIp(req)}`, 5, 10 * 60_000)) {
    return Response.json({ error: t.api.tooManyLeads }, { status: 429 });
  }
  const parsed = bodySchema(t).safeParse(raw);
  if (!parsed.success) {
    return Response.json({ error: parsed.error.issues[0]?.message ?? t.api.badData }, { status: 400 });
  }
  const d = parsed.data;

  let channel: "web" | "telegram" = "web";
  let telegramUser: string | null = null;
  if (d.channel === "telegram") {
    const user = verifyInitData(d.initData ?? "", process.env.TELEGRAM_BOT_TOKEN ?? "");
    if (!user) return Response.json({ error: t.api.badSignature }, { status: 401 });
    channel = "telegram";
    telegramUser = `${displayTelegramUser(user)}, id ${user.id}`;
  }

  let productId: number | null = null;
  if (d.product) {
    const [p] = await db()
      .select({ id: schema.products.id })
      .from(schema.products)
      .where(eq(schema.products.slug, d.product));
    productId = p?.id ?? null;
  }

  const [lead] = await db()
    .insert(schema.leads)
    .values({
      name: d.name,
      phone: normalizeUzPhone(d.phone)!,
      message: d.message,
      productId,
      channel,
      telegramUser,
      locale: lang,
    })
    .returning({ id: schema.leads.id });

  // Telegram delivery runs after the response; failures stay visible in the admin ("Не ушла в Telegram").
  after(() => notifyLead(lead.id).catch((e) => console.error("[leads] telegram notify failed:", e)));

  return Response.json({ ok: true, id: lead.id }, { status: 201 });
}

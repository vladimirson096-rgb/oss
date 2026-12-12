import "server-only";
import { and, asc, count, desc, eq, ilike, or, sql, type SQL } from "drizzle-orm";
import { requireAdmin } from "@/lib/auth";
import { getSiteContent, toProduct } from "@/lib/data";
import { db, schema } from "@/lib/db/client";
import type { Lang } from "@/i18n/config";
import type { Product, ProductI18n } from "@/lib/types";

export async function loadDashboard() {
  await requireAdmin();
  const d = db();
  const [[leadsNew], [kbUnverified], [messagesToday], [kbTotal], recentLeads] = await Promise.all([
    d.select({ n: count() }).from(schema.leads).where(eq(schema.leads.status, "new")),
    d.select({ n: count() }).from(schema.kbEntries).where(eq(schema.kbEntries.status, "unverified")),
    d
      .select({ n: count() })
      .from(schema.chatMessages)
      .where(sql`${schema.chatMessages.createdAt} > now() - interval '24 hours'`),
    d.select({ n: count() }).from(schema.kbEntries),
    d.select().from(schema.leads).orderBy(desc(schema.leads.createdAt)).limit(5),
  ]);
  return {
    leadsNew: leadsNew.n,
    kbUnverified: kbUnverified.n,
    messagesToday: messagesToday.n,
    kbTotal: kbTotal.n,
    recentLeads,
  };
}

export async function loadContent(lang: Lang) {
  await requireAdmin();
  return getSiteContent(lang);
}

export type AdminProduct = Product & { i18n: ProductI18n };

export async function loadProducts(): Promise<AdminProduct[]> {
  await requireAdmin();
  const rows = await db()
    .select()
    .from(schema.products)
    .orderBy(asc(schema.products.category), asc(schema.products.sort), asc(schema.products.id));
  return rows.map((r) => ({ ...toProduct(r), i18n: r.i18n ?? {} }));
}

export type KbFilter = "all" | "unverified" | "ai" | "faq";

export async function loadKb(filter: KbFilter, q: string, lang: Lang | "all" = "all") {
  await requireAdmin();
  const conds: SQL[] = [];
  if (lang !== "all") conds.push(eq(schema.kbEntries.locale, lang));
  if (filter === "unverified") conds.push(eq(schema.kbEntries.status, "unverified"));
  if (filter === "ai") conds.push(eq(schema.kbEntries.source, "ai"));
  if (filter === "faq") conds.push(eq(schema.kbEntries.showInFaq, true));
  if (q) {
    conds.push(or(ilike(schema.kbEntries.question, `%${q}%`), ilike(schema.kbEntries.answer, `%${q}%`))!);
  }
  return db()
    .select()
    .from(schema.kbEntries)
    .where(conds.length ? and(...conds) : undefined)
    .orderBy(desc(schema.kbEntries.updatedAt))
    .limit(200);
}

export async function loadMessages(q: string, page: number) {
  await requireAdmin();
  const PAGE = 30;
  const where = q
    ? or(ilike(schema.chatMessages.question, `%${q}%`), ilike(schema.chatMessages.answer, `%${q}%`))
    : undefined;
  const [rows, [total]] = await Promise.all([
    db()
      .select()
      .from(schema.chatMessages)
      .where(where)
      .orderBy(desc(schema.chatMessages.createdAt))
      .limit(PAGE)
      .offset((page - 1) * PAGE),
    db().select({ n: count() }).from(schema.chatMessages).where(where),
  ]);
  return { rows, total: total.n, pages: Math.max(1, Math.ceil(total.n / PAGE)) };
}

export async function loadLeads(status: "all" | "new" | "in_progress" | "closed") {
  await requireAdmin();
  return db()
    .select({
      lead: schema.leads,
      productName: schema.products.name,
    })
    .from(schema.leads)
    .leftJoin(schema.products, eq(schema.leads.productId, schema.products.id))
    .where(status === "all" ? undefined : eq(schema.leads.status, status))
    .orderBy(desc(schema.leads.createdAt))
    .limit(200);
}

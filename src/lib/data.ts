import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { and, asc, desc, eq } from "drizzle-orm";
import { seedContent } from "@/data/seed";
import { db, schema } from "@/lib/db/client";
import type { FaqItem, Product, SiteContent } from "@/lib/types";

export const TAGS = { content: "content", products: "products", faq: "faq" } as const;

export async function getSiteContent(): Promise<SiteContent> {
  "use cache";
  cacheLife("hours");
  cacheTag(TAGS.content);
  const rows = await db()
    .select()
    .from(schema.siteContent)
    .where(eq(schema.siteContent.key, "main"))
    .limit(1);
  // Missing keys fall back to defaults, so new fields don't break old rows.
  return { ...seedContent, ...((rows[0]?.value as Partial<SiteContent>) ?? {}) };
}

export async function getProducts(): Promise<Product[]> {
  "use cache";
  cacheLife("hours");
  cacheTag(TAGS.products);
  const rows = await db()
    .select()
    .from(schema.products)
    .orderBy(asc(schema.products.category), asc(schema.products.sort), asc(schema.products.id));
  return rows.map(toProduct);
}

export async function getFaq(): Promise<FaqItem[]> {
  "use cache";
  cacheLife("hours");
  cacheTag(TAGS.faq);
  const rows = await db()
    .select({ id: schema.kbEntries.id, question: schema.kbEntries.question, answer: schema.kbEntries.answer })
    .from(schema.kbEntries)
    .where(and(eq(schema.kbEntries.showInFaq, true), eq(schema.kbEntries.status, "verified")))
    .orderBy(desc(schema.kbEntries.hits), asc(schema.kbEntries.id))
    .limit(8);
  return rows;
}

export function toProduct(r: typeof schema.products.$inferSelect): Product {
  return {
    id: r.id,
    slug: r.slug,
    category: r.category,
    name: r.name,
    brand: r.brand,
    description: r.description,
    specs: r.specs ?? {},
    priceUzs: Number(r.priceUzs),
    diameterMm: r.diameterMm == null ? null : Number(r.diameterMm),
    inStock: r.inStock,
    sort: r.sort,
  };
}

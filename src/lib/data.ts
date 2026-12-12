import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { and, asc, desc, eq, inArray } from "drizzle-orm";
import { seedContent } from "@/data/seed";
import { DEFAULT_LANG, type Lang } from "@/i18n/config";
import { db, schema } from "@/lib/db/client";
import { SHARED_CONTENT_KEYS, type FaqItem, type Product, type SiteContent } from "@/lib/types";

export const TAGS = { content: "content", products: "products", faq: "faq" } as const;

/** Row key in site_content: "main" holds Russian and the shared fields, "main.uz" / "main.en" the translations. */
export function contentKey(lang: Lang) {
  return lang === DEFAULT_LANG ? "main" : `main.${lang}`;
}

function omitShared(v: Partial<SiteContent>): Partial<SiteContent> {
  const out: Partial<SiteContent> = { ...v };
  for (const k of SHARED_CONTENT_KEYS) delete out[k];
  return out;
}

function pickShared(v: Partial<SiteContent>): Partial<SiteContent> {
  return Object.fromEntries(SHARED_CONTENT_KEYS.filter((k) => v[k] != null).map((k) => [k, v[k]]));
}

export async function getSiteContent(lang: Lang = DEFAULT_LANG): Promise<SiteContent> {
  "use cache";
  cacheLife("hours");
  cacheTag(TAGS.content);
  const keys = [...new Set([contentKey(DEFAULT_LANG), contentKey(lang)])];
  const rows = await db().select().from(schema.siteContent).where(inArray(schema.siteContent.key, keys));
  const base = (rows.find((r) => r.key === contentKey(DEFAULT_LANG))?.value ?? {}) as Partial<SiteContent>;
  // Missing keys fall back to the seed of that language, so new fields don't break old rows.
  if (lang === DEFAULT_LANG) return { ...seedContent.ru, ...base };
  const own = (rows.find((r) => r.key === contentKey(lang))?.value ?? {}) as Partial<SiteContent>;
  return { ...seedContent[lang], ...omitShared(own), ...pickShared(base) };
}

export async function getProducts(lang: Lang = DEFAULT_LANG): Promise<Product[]> {
  "use cache";
  cacheLife("hours");
  cacheTag(TAGS.products);
  const rows = await db()
    .select()
    .from(schema.products)
    .orderBy(asc(schema.products.category), asc(schema.products.sort), asc(schema.products.id));
  return rows.map((r) => toProduct(r, lang));
}

export async function getFaq(lang: Lang = DEFAULT_LANG): Promise<FaqItem[]> {
  "use cache";
  cacheLife("hours");
  cacheTag(TAGS.faq);
  const rows = await db()
    .select({ id: schema.kbEntries.id, question: schema.kbEntries.question, answer: schema.kbEntries.answer })
    .from(schema.kbEntries)
    .where(
      and(
        eq(schema.kbEntries.showInFaq, true),
        eq(schema.kbEntries.status, "verified"),
        eq(schema.kbEntries.locale, lang),
      ),
    )
    .orderBy(desc(schema.kbEntries.hits), asc(schema.kbEntries.id))
    .limit(8);
  return rows;
}

/** Russian row with the translation laid over it. An empty translated field falls back to Russian. */
export function toProduct(r: typeof schema.products.$inferSelect, lang: Lang = DEFAULT_LANG): Product {
  const tr = lang === DEFAULT_LANG ? undefined : r.i18n?.[lang as "uz"];
  const specs = tr?.specs && Object.keys(tr.specs).length ? tr.specs : (r.specs ?? {});
  return {
    id: r.id,
    slug: r.slug,
    category: r.category,
    name: tr?.name?.trim() || r.name,
    brand: r.brand,
    description: tr?.description?.trim() || r.description,
    specs,
    priceUzs: Number(r.priceUzs),
    diameterMm: r.diameterMm == null ? null : Number(r.diameterMm),
    inStock: r.inStock,
    sort: r.sort,
  };
}

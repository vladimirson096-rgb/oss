import {
  bigint,
  boolean,
  integer,
  json,
  jsonb,
  numeric,
  pgEnum,
  pgTable,
  serial,
  text,
  timestamp,
} from "drizzle-orm/pg-core";
import type { Lang } from "@/i18n/config";
import type { ProductI18n } from "@/lib/types";

// Mirrors db/migrations/*.sql. Migrations are hand-written SQL (tsvector, pg_trgm).

export const productCategory = pgEnum("product_category", ["implant", "instrument", "equipment"]);
export const kbSource = pgEnum("kb_source", ["admin", "ai"]);
export const kbStatus = pgEnum("kb_status", ["verified", "unverified"]);
export const answerSource = pgEnum("answer_source", ["kb", "ai", "fallback"]);
export const channel = pgEnum("channel", ["web", "telegram"]);
export const leadStatus = pgEnum("lead_status", ["new", "in_progress", "closed"]);

const ts = (name: string) => timestamp(name, { withTimezone: true }).notNull().defaultNow();

export const siteContent = pgTable("site_content", {
  key: text("key").primaryKey(),
  value: jsonb("value").notNull(),
  updatedAt: ts("updated_at"),
});

export const products = pgTable("products", {
  id: serial("id").primaryKey(),
  slug: text("slug").notNull().unique(),
  category: productCategory("category").notNull(),
  name: text("name").notNull(),
  brand: text("brand").notNull().default(""),
  description: text("description").notNull().default(""),
  specs: json("specs").$type<Record<string, string>>().notNull().default({}),
  priceUzs: bigint("price_uzs", { mode: "number" }).notNull(),
  diameterMm: numeric("diameter_mm", { precision: 3, scale: 1, mode: "number" }),
  inStock: boolean("in_stock").notNull().default(true),
  sort: integer("sort").notNull().default(0),
  i18n: json("i18n").$type<ProductI18n>().notNull().default({}),
  createdAt: ts("created_at"),
  updatedAt: ts("updated_at"),
});

export const kbEntries = pgTable("kb_entries", {
  id: serial("id").primaryKey(),
  question: text("question").notNull(),
  answer: text("answer").notNull(),
  source: kbSource("source").notNull().default("admin"),
  status: kbStatus("status").notNull().default("verified"),
  showInFaq: boolean("show_in_faq").notNull().default(false),
  hits: integer("hits").notNull().default(0),
  locale: text("locale").$type<Lang>().notNull().default("ru"),
  createdAt: ts("created_at"),
  updatedAt: ts("updated_at"),
});

export const chatMessages = pgTable("chat_messages", {
  id: serial("id").primaryKey(),
  sessionId: text("session_id").notNull(),
  question: text("question").notNull(),
  answer: text("answer").notNull(),
  source: answerSource("source").notNull(),
  kbEntryId: integer("kb_entry_id").references(() => kbEntries.id, { onDelete: "set null" }),
  channel: channel("channel").notNull().default("web"),
  locale: text("locale").$type<Lang>().notNull().default("ru"),
  createdAt: ts("created_at"),
  updatedAt: ts("updated_at"),
});

export const leads = pgTable("leads", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  phone: text("phone").notNull(),
  message: text("message").notNull().default(""),
  productId: integer("product_id").references(() => products.id, { onDelete: "set null" }),
  channel: channel("channel").notNull().default("web"),
  telegramUser: text("telegram_user"),
  status: leadStatus("status").notNull().default("new"),
  telegramSent: boolean("telegram_sent").notNull().default(false),
  locale: text("locale").$type<Lang>().notNull().default("ru"),
  createdAt: ts("created_at"),
});

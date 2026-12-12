"use server";

import { refresh, updateTag } from "next/cache";
import { redirect } from "next/navigation";
import { eq } from "drizzle-orm";
import { z } from "zod";
import { createSession, destroySession, passwordMatches, requireAdmin } from "@/lib/auth";
import { TAGS, contentKey } from "@/lib/data";
import { DEFAULT_LANG, toLang } from "@/i18n/config";
import { db, schema } from "@/lib/db/client";
import { normalizeUzPhone } from "@/lib/format";
import type { ProductI18n, SiteContent } from "@/lib/types";

export type ActionState = { ok: boolean; message: string } | null;

const ok = (message: string): ActionState => ({ ok: true, message });
const fail = (message: string): ActionState => ({ ok: false, message });

function firstIssue(e: z.ZodError) {
  return e.issues[0]?.message ?? "Проверьте поля формы.";
}

// ---------- Auth ----------

export async function login(_: ActionState, form: FormData): Promise<ActionState> {
  const password = String(form.get("password") ?? "");
  if (!passwordMatches(password)) return fail("Неверный пароль.");
  await createSession();
  redirect("/admin");
}

export async function logout() {
  await destroySession();
  redirect("/admin/login");
}

// ---------- Content ----------

const translatedContentSchema = z.object({
  heroTitle: z.string().trim().min(5, "Заголовок слишком короткий.").max(120),
  heroLead: z.string().trim().min(10, "Подзаголовок слишком короткий.").max(400),
  heroNote: z.string().trim().max(120),
  address: z.string().trim().min(5).max(200),
  hours: z.string().trim().min(3).max(80),
});

const contentSchema = z.object({
  heroTitle: z.string().trim().min(5, "Заголовок слишком короткий.").max(120),
  heroLead: z.string().trim().min(10, "Подзаголовок слишком короткий.").max(400),
  heroNote: z.string().trim().max(120),
  phone: z.string().refine((v) => normalizeUzPhone(v) !== null, "Телефон в формате +998 (71) 200-50-50."),
  telegram: z
    .string()
    .trim()
    .regex(/^[A-Za-z0-9_]{4,32}$/, "Telegram без @, латиница, цифры и _."),
  email: z.email("Неверный email."),
  address: z.string().trim().min(5).max(200),
  hours: z.string().trim().min(3).max(80),
});

/** Russian ("main") carries the shared phone, Telegram and email; "main.uz" / "main.en" only the texts. */
export async function saveContent(_: ActionState, form: FormData): Promise<ActionState> {
  await requireAdmin();
  const lang = toLang(form.get("lang"));
  const steps = readSteps(form);
  let value: Partial<SiteContent>;
  if (lang === DEFAULT_LANG) {
    const parsed = contentSchema.safeParse(Object.fromEntries(form));
    if (!parsed.success) return fail(firstIssue(parsed.error));
    value = { ...parsed.data, phone: normalizeUzPhone(parsed.data.phone)!, steps };
  } else {
    const parsed = translatedContentSchema.safeParse(Object.fromEntries(form));
    if (!parsed.success) return fail(firstIssue(parsed.error));
    value = { ...parsed.data, steps };
  }

  await db()
    .insert(schema.siteContent)
    .values({ key: contentKey(lang), value })
    .onConflictDoUpdate({ target: schema.siteContent.key, set: { value, updatedAt: new Date() } });
  updateTag(TAGS.content);
  return ok(`Контент (${lang.toUpperCase()}) сохранён и опубликован.`);
}

function readSteps(form: FormData): SiteContent["steps"] {
  const steps: SiteContent["steps"] = [];
  for (let i = 0; i < 4; i++) {
    const title = String(form.get(`step${i}Title`) ?? "").trim();
    const text = String(form.get(`step${i}Text`) ?? "").trim();
    if (title && text) steps.push({ title, text });
  }
  return steps;
}

// ---------- Products ----------

const productSchema = z.object({
  id: z.coerce.number().int().optional(),
  slug: z
    .string()
    .trim()
    .regex(/^[a-z0-9-]{3,60}$/, "Slug: латиница в нижнем регистре, цифры и дефис."),
  category: z.enum(["implant", "instrument", "equipment"]),
  name: z.string().trim().min(2, "Укажите название.").max(120),
  brand: z.string().trim().max(60).default(""),
  description: z.string().trim().max(600).default(""),
  priceUzs: z.coerce
    .number({ error: "Цена должна быть числом." })
    .int("Цена в сумах без тийинов.")
    .min(0)
    .max(100_000_000_000),
  diameterMm: z
    .union([z.literal(""), z.coerce.number().min(2).max(7)])
    .transform((v) => (v === "" ? null : v)),
  inStock: z.preprocess((v) => v === "on" || v === "true", z.boolean()),
  sort: z.coerce.number().int().default(0),
  specs: z.string().default(""),
});

function parseSpecs(raw: string): Record<string, string> {
  const out: Record<string, string> = {};
  for (const line of raw.split("\n")) {
    const i = line.indexOf(":");
    if (i > 0) {
      const k = line.slice(0, i).trim();
      const v = line.slice(i + 1).trim();
      if (k && v) out[k] = v;
    }
  }
  return out;
}

/** name_uz, description_uz, specs_uz ... Empty fields are dropped, so the site falls back to Russian. */
function readTranslations(form: FormData): ProductI18n {
  const out: ProductI18n = {};
  for (const lang of ["uz"] as const) {
    const name = String(form.get(`name_${lang}`) ?? "")
      .trim()
      .slice(0, 120);
    const description = String(form.get(`description_${lang}`) ?? "")
      .trim()
      .slice(0, 600);
    const specs = parseSpecs(String(form.get(`specs_${lang}`) ?? ""));
    const t = {
      ...(name ? { name } : {}),
      ...(description ? { description } : {}),
      ...(Object.keys(specs).length ? { specs } : {}),
    };
    if (Object.keys(t).length) out[lang] = t;
  }
  return out;
}

export async function saveProduct(_: ActionState, form: FormData): Promise<ActionState> {
  await requireAdmin();
  const raw = Object.fromEntries(form);
  // Prices can be typed with spaces: "1 150 000".
  if (typeof raw.priceUzs === "string") raw.priceUzs = raw.priceUzs.replace(/[\s ]/g, "");
  if (!raw.id) delete raw.id;
  const parsed = productSchema.safeParse(raw);
  if (!parsed.success) return fail(firstIssue(parsed.error));
  const { id, specs, ...rest } = parsed.data;
  const values = { ...rest, specs: parseSpecs(specs), i18n: readTranslations(form) };

  try {
    if (id) {
      await db()
        .update(schema.products)
        .set({ ...values, updatedAt: new Date() })
        .where(eq(schema.products.id, id));
    } else {
      await db().insert(schema.products).values(values);
    }
  } catch (e) {
    if (String(e).includes("products_slug_key")) return fail("Товар с таким slug уже есть.");
    throw e;
  }
  updateTag(TAGS.products);
  return ok(id ? "Товар обновлён." : "Товар добавлен.");
}

export async function deleteProduct(form: FormData) {
  await requireAdmin();
  const id = Number(form.get("id"));
  if (!Number.isInteger(id)) return;
  await db().delete(schema.products).where(eq(schema.products.id, id));
  updateTag(TAGS.products);
}

// ---------- Knowledge base ----------

const kbSchema = z.object({
  id: z.coerce.number().int().optional(),
  question: z.string().trim().min(3, "Вопрос слишком короткий.").max(500),
  answer: z.string().trim().min(2, "Ответ пустой.").max(4000),
  status: z.enum(["verified", "unverified"]),
  locale: z.enum(["ru", "uz"]).default("ru"),
  showInFaq: z.preprocess((v) => v === "on" || v === "true", z.boolean()),
});

export async function saveKbEntry(_: ActionState, form: FormData): Promise<ActionState> {
  await requireAdmin();
  const raw = Object.fromEntries(form);
  if (!raw.id) delete raw.id;
  const parsed = kbSchema.safeParse(raw);
  if (!parsed.success) return fail(firstIssue(parsed.error));
  const { id, ...values } = parsed.data;
  if (id) {
    await db()
      .update(schema.kbEntries)
      .set({ ...values, updatedAt: new Date() })
      .where(eq(schema.kbEntries.id, id));
  } else {
    await db()
      .insert(schema.kbEntries)
      .values({ ...values, source: "admin" });
  }
  updateTag(TAGS.faq);
  return ok(id ? "Запись обновлена." : "Запись добавлена в базу знаний.");
}

export async function verifyKbEntry(form: FormData) {
  await requireAdmin();
  const id = Number(form.get("id"));
  if (!Number.isInteger(id)) return;
  await db()
    .update(schema.kbEntries)
    .set({ status: "verified", updatedAt: new Date() })
    .where(eq(schema.kbEntries.id, id));
  updateTag(TAGS.faq);
}

export async function deleteKbEntry(form: FormData) {
  await requireAdmin();
  const id = Number(form.get("id"));
  if (!Number.isInteger(id)) return;
  await db().delete(schema.kbEntries).where(eq(schema.kbEntries.id, id));
  updateTag(TAGS.faq);
}

// ---------- Chat messages ----------

const messageSchema = z.object({
  id: z.coerce.number().int(),
  question: z.string().trim().min(1, "Вопрос пустой.").max(500),
  answer: z.string().trim().min(1, "Ответ пустой.").max(4000),
  syncKb: z.preprocess((v) => v === "on", z.boolean()),
});

export async function saveMessage(_: ActionState, form: FormData): Promise<ActionState> {
  await requireAdmin();
  const parsed = messageSchema.safeParse(Object.fromEntries(form));
  if (!parsed.success) return fail(firstIssue(parsed.error));
  const { id, question, answer, syncKb } = parsed.data;

  const [msg] = await db()
    .update(schema.chatMessages)
    .set({ question, answer, updatedAt: new Date() })
    .where(eq(schema.chatMessages.id, id))
    .returning();
  if (!msg) return fail("Сообщение не найдено, возможно, его уже удалили.");

  // Optionally push the corrected answer into the linked KB entry so the assistant stops repeating the old one.
  if (syncKb && msg.kbEntryId) {
    await db()
      .update(schema.kbEntries)
      .set({ answer, status: "verified", updatedAt: new Date() })
      .where(eq(schema.kbEntries.id, msg.kbEntryId));
    updateTag(TAGS.faq);
  } else {
    refresh();
  }
  return ok(syncKb && msg.kbEntryId ? "Сообщение и запись в базе знаний обновлены." : "Сообщение обновлено.");
}

export async function deleteMessage(form: FormData) {
  await requireAdmin();
  const id = Number(form.get("id"));
  if (!Number.isInteger(id)) return;
  await db().delete(schema.chatMessages).where(eq(schema.chatMessages.id, id));
  refresh();
}

// ---------- Leads ----------

export async function setLeadStatus(form: FormData) {
  await requireAdmin();
  const id = Number(form.get("id"));
  const status = z.enum(["new", "in_progress", "closed"]).safeParse(form.get("status"));
  if (!Number.isInteger(id) || !status.success) return;
  await db().update(schema.leads).set({ status: status.data }).where(eq(schema.leads.id, id));
  refresh();
}

export async function deleteLead(form: FormData) {
  await requireAdmin();
  const id = Number(form.get("id"));
  if (!Number.isInteger(id)) return;
  await db().delete(schema.leads).where(eq(schema.leads.id, id));
  refresh();
}

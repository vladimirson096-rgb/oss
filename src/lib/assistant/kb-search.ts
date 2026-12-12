import "server-only";
import { sql } from "drizzle-orm";
import { db } from "@/lib/db/client";
import type { Lang } from "@/i18n/config";

export type KbCandidate = { id: number; question: string; answer: string; score: number };

/**
 * Stems of generic question words. They say nothing about the subject, so "Сколько стоит томограф?"
 * must not match "Сколько стоит имплант?".
 */
const GENERIC_RU = [
  "скольк",
  "стоит",
  "стоим",
  "стоимост",
  "цен",
  "ест",
  "как",
  "можн",
  "нужн",
  "ваш",
  "вас",
  "подскаж",
  "скаж",
  "пожалуйст",
  "хот",
  "интересует",
  "узна",
  "мож",
  "наличи",
  "купит",
  "сколк",
];

/** Uzbek has no stemmer in Postgres ('simple' config), so these are whole words. */
const GENERIC_UZ = [
  "qancha",
  "necha",
  "turadi",
  "narx",
  "narxi",
  "bormi",
  "bor",
  "qanday",
  "qaysi",
  "kerak",
  "mumkin",
  "mumkinmi",
  "sizda",
  "sizlarda",
  "iltimos",
  "menga",
  "ayting",
  "aytib",
  "bering",
  "bilmoqchi",
  "edim",
  "va",
  "uchun",
];

const CONFIG: Record<Lang, { config: string; generic: string[] }> = {
  ru: { config: "russian", generic: GENERIC_RU },
  uz: { config: "simple", generic: GENERIC_UZ },
};

/**
 * Lexical search over the knowledge base.
 * score = max(trigram similarity of the questions, F1 of subject lexemes in query and entry).
 * Searches only entries of the given language. Lexemes come from that language's stemmer
 * (Russian; plain words for Uzbek), so "импланты" and "импланта" match.
 */
export async function searchKb(query: string, lang: Lang = "ru", limit = 5): Promise<KbCandidate[]> {
  let q = query.trim().toLowerCase().slice(0, 500);
  // People type o'z / g'oya with an apostrophe; the KB uses the proper oʻ / gʻ (U+02BB).
  if (lang === "uz") q = q.replace(/([og])[‘’`'ʼ]/g, "$1ʻ");
  const { config, generic: words } = CONFIG[lang];
  const generic = `{${words.join(",")}}`;
  const res = await db().execute(sql`
    WITH ql AS (
      SELECT coalesce(array_agg(lexeme), '{}') AS lx
      FROM unnest(to_tsvector(${config}::regconfig, ${q}))
      WHERE lexeme <> ALL (${generic}::text[])
    ),
    scored AS (
      SELECT k.id, k.question, k.answer, k.status, k.hits,
        similarity(lower(k.question), ${q}) AS sim,
        ql.lx AS qlx,
        array(SELECT x FROM unnest(tsvector_to_array(k.search)) x WHERE x <> ALL (${generic}::text[])) AS elx
      FROM kb_entries k, ql
      WHERE k.locale = ${lang}
    ),
    cov AS (
      SELECT *,
        (SELECT count(*) FROM unnest(qlx) l WHERE l = ANY (elx))::float AS hit
      FROM scored
    )
    SELECT id, question, answer,
      greatest(
        sim,
        CASE WHEN cardinality(qlx) > 0 AND cardinality(elx) > 0 AND hit > 0
          THEN 2 * (hit / cardinality(qlx)) * (hit / cardinality(elx))
               / ((hit / cardinality(qlx)) + (hit / cardinality(elx)))
          ELSE 0 END
      ) AS score
    FROM cov
    ORDER BY score DESC, status ASC, hits DESC
    LIMIT ${limit}
  `);
  const rows = (res as unknown as { rows?: unknown[] }).rows ?? (res as unknown as unknown[]);
  return (rows as { id: number; question: string; answer: string; score: number | string }[]).map((r) => ({
    id: Number(r.id),
    question: r.question,
    answer: r.answer,
    score: Number(r.score),
  }));
}

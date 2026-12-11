import "server-only";
import { sql } from "drizzle-orm";
import { db } from "@/lib/db/client";

export type KbCandidate = { id: number; question: string; answer: string; score: number };

/**
 * Stems of generic question words. They say nothing about the subject, so "Сколько стоит томограф?"
 * must not match "Сколько стоит имплант?".
 */
const GENERIC = [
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

/**
 * Lexical search over the knowledge base.
 * score = max(trigram similarity of the questions, F1 of subject lexemes in query and entry).
 * Lexemes come from the Russian snowball stemmer, so "импланты" and "импланта" match.
 */
export async function searchKb(query: string, limit = 5): Promise<KbCandidate[]> {
  const q = query.trim().toLowerCase().slice(0, 500);
  const generic = `{${GENERIC.join(",")}}`;
  const res = await db().execute(sql`
    WITH ql AS (
      SELECT coalesce(array_agg(lexeme), '{}') AS lx
      FROM unnest(to_tsvector('russian', ${q}))
      WHERE lexeme <> ALL (${generic}::text[])
    ),
    scored AS (
      SELECT k.id, k.question, k.answer, k.status, k.hits,
        similarity(lower(k.question), ${q}) AS sim,
        ql.lx AS qlx,
        array(SELECT x FROM unnest(tsvector_to_array(k.search)) x WHERE x <> ALL (${generic}::text[])) AS elx
      FROM kb_entries k, ql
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

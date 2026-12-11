import "server-only";
import { sql } from "drizzle-orm";
import { db } from "@/lib/db/client";

export type KbCandidate = { id: number; question: string; answer: string; score: number };

/**
 * Lexical search over the knowledge base.
 * score = max(trigram similarity of the whole question, share of query lexemes found in the entry).
 * Lexemes come from the Russian snowball stemmer, so "импланты" and "импланта" match.
 */
export async function searchKb(query: string, limit = 5): Promise<KbCandidate[]> {
  const q = query.trim().toLowerCase().slice(0, 500);
  const res = await db().execute(sql`
    WITH ql AS (
      SELECT coalesce(array_agg(lexeme), '{}') AS lx
      FROM unnest(to_tsvector('russian', ${q}))
    )
    SELECT k.id, k.question, k.answer,
      greatest(
        similarity(lower(k.question), ${q}),
        CASE WHEN cardinality(ql.lx) >= 2 THEN
          (SELECT count(*) FROM unnest(ql.lx) l WHERE l = ANY (tsvector_to_array(k.search)))::float
            / cardinality(ql.lx)
        ELSE 0 END
      ) AS score
    FROM kb_entries k, ql
    ORDER BY score DESC, k.status ASC, k.hits DESC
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

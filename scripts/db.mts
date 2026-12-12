// Usage: tsx scripts/db.ts migrate | seed | reset
// Works with Neon (TLS) and a local Postgres. Reads DATABASE_URL from .env.local or the environment.
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { config } from "dotenv";
import { neon } from "@neondatabase/serverless";
import pg from "pg";
import { seedContent, seedKb, seedProducts } from "../src/data/seed";

config({ path: ".env.local" });
config();

const url = process.env.DATABASE_URL;
if (!url) {
  console.error("DATABASE_URL is not set");
  process.exit(1);
}

type Db = {
  query<T = Record<string, unknown>>(text: string, params?: unknown[]): Promise<{ rows: T[] }>;
  /** Runs several statements atomically. */
  batch(statements: string[]): Promise<void>;
  end(): Promise<void>;
};

/** Splits a SQL file on top-level semicolons, keeping $$ ... $$ bodies intact. */
export function splitSql(sql: string): string[] {
  const out: string[] = [];
  let cur = "";
  let inDollar = false;
  for (const line of sql.split("\n")) {
    if (line.trim().startsWith("--") && !inDollar) continue;
    const count = (line.match(/\$\$/g) ?? []).length;
    if (count % 2 === 1) inDollar = !inDollar;
    cur += line + "\n";
    if (!inDollar && line.trimEnd().endsWith(";")) {
      if (cur.trim()) out.push(cur.trim());
      cur = "";
    }
  }
  if (cur.trim()) out.push(cur.trim());
  return out;
}

// Neon: HTTPS driver (works where port 5432 is closed). Local Postgres: node-postgres.
async function connect(): Promise<Db> {
  if (/neon\.tech/.test(url!)) {
    const sql = neon(url!);
    return {
      query: async (text, params = []) => ({ rows: (await sql.query(text, params)) as never[] }),
      batch: async (statements) => {
        await sql.transaction(statements.map((st) => sql.query(st)));
      },
      end: async () => {},
    };
  }
  const client = new pg.Client({ connectionString: url });
  await client.connect();
  return {
    query: async (text, params = []) => ({ rows: (await client.query(text, params)).rows }),
    batch: async (statements) => {
      await client.query("BEGIN");
      try {
        for (const st of statements) await client.query(st);
        await client.query("COMMIT");
      } catch (e) {
        await client.query("ROLLBACK");
        throw e;
      }
    },
    end: () => client.end(),
  };
}

const client = await connect();

async function migrate() {
  await client.query(
    "CREATE TABLE IF NOT EXISTS _migrations (name text PRIMARY KEY, applied_at timestamptz NOT NULL DEFAULT now())",
  );
  const dir = join(process.cwd(), "db", "migrations");
  const files = readdirSync(dir)
    .filter((f) => f.endsWith(".sql"))
    .sort();
  const { rows } = await client.query<{ name: string }>("SELECT name FROM _migrations");
  const done = new Set(rows.map((r) => r.name));
  for (const f of files) {
    if (done.has(f)) continue;
    const statements = splitSql(readFileSync(join(dir, f), "utf8"));
    await client.batch([...statements, `INSERT INTO _migrations (name) VALUES ('${f.replace(/'/g, "''")}')`]);
    console.log("applied", f);
  }
}

const SHARED = ["phone", "telegram", "email"];

/** Idempotent: fills only what is missing, so it doubles as the i18n backfill for a live DB. */
async function seed() {
  for (const [lang, content] of Object.entries(seedContent)) {
    const value =
      lang === "ru"
        ? content
        : Object.fromEntries(Object.entries(content).filter(([k]) => !SHARED.includes(k)));
    await client.query(`INSERT INTO site_content (key, value) VALUES ($1, $2) ON CONFLICT (key) DO NOTHING`, [
      lang === "ru" ? "main" : `main.${lang}`,
      JSON.stringify(value),
    ]);
  }
  for (const p of seedProducts) {
    await client.query(
      `INSERT INTO products (slug, category, name, brand, description, specs, price_uzs, diameter_mm, in_stock, sort, i18n)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11) ON CONFLICT (slug) DO NOTHING`,
      [
        p.slug,
        p.category,
        p.name,
        p.brand,
        p.description,
        JSON.stringify(p.specs),
        p.priceUzs,
        p.diameterMm,
        p.inStock,
        p.sort,
        JSON.stringify(p.i18n),
      ],
    );
    await client.query(`UPDATE products SET i18n = $1 WHERE slug = $2 AND i18n::text = '{}'`, [
      JSON.stringify(p.i18n),
      p.slug,
    ]);
  }
  for (const [lang, entries] of Object.entries(seedKb)) {
    const { rows } = await client.query<{ n: string }>(
      "SELECT count(*)::text AS n FROM kb_entries WHERE locale = $1",
      [lang],
    );
    if (rows[0].n !== "0") continue;
    for (const k of entries) {
      await client.query(
        "INSERT INTO kb_entries (question, answer, source, status, show_in_faq, locale) VALUES ($1,$2,'admin','verified',$3,$4)",
        [k.question, k.answer, k.showInFaq, lang],
      );
    }
  }
  console.log("seeded");
}

async function reset() {
  await client.query(
    "DROP TABLE IF EXISTS leads, chat_messages, kb_entries, products, site_content, _migrations CASCADE",
  );
  await client.query(
    "DROP TYPE IF EXISTS product_category, kb_source, kb_status, answer_source, channel, lead_status CASCADE",
  );
  console.log("reset");
}

const cmd = process.argv[2];
try {
  if (cmd === "migrate") await migrate();
  else if (cmd === "seed") await seed();
  else if (cmd === "reset") await reset();
  else if (cmd === "setup") {
    await migrate();
    await seed();
  } else throw new Error(`unknown command: ${cmd}`);
} finally {
  await client.end();
}

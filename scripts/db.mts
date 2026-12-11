// Usage: tsx scripts/db.ts migrate | seed | reset
// Works with Neon (TLS) and a local Postgres. Reads DATABASE_URL from .env.local or the environment.
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { config } from "dotenv";
import pg from "pg";
import { seedContent, seedKb, seedProducts } from "../src/data/seed";

config({ path: ".env.local" });
config();

const url = process.env.DATABASE_URL;
if (!url) {
  console.error("DATABASE_URL is not set");
  process.exit(1);
}

const client = new pg.Client({
  connectionString: url,
  ssl: /neon\.tech|sslmode=require/.test(url) ? { rejectUnauthorized: true } : undefined,
});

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
    const sql = readFileSync(join(dir, f), "utf8");
    await client.query("BEGIN");
    try {
      await client.query(sql);
      await client.query("INSERT INTO _migrations (name) VALUES ($1)", [f]);
      await client.query("COMMIT");
      console.log("applied", f);
    } catch (e) {
      await client.query("ROLLBACK");
      throw e;
    }
  }
}

async function seed() {
  await client.query(
    `INSERT INTO site_content (key, value) VALUES ('main', $1)
     ON CONFLICT (key) DO NOTHING`,
    [JSON.stringify(seedContent)],
  );
  for (const p of seedProducts) {
    await client.query(
      `INSERT INTO products (slug, category, name, brand, description, specs, price_uzs, diameter_mm, in_stock, sort)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10) ON CONFLICT (slug) DO NOTHING`,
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
      ],
    );
  }
  const { rows } = await client.query<{ n: string }>("SELECT count(*)::text AS n FROM kb_entries");
  if (rows[0].n === "0") {
    for (const k of seedKb) {
      await client.query(
        "INSERT INTO kb_entries (question, answer, source, status, show_in_faq) VALUES ($1,$2,'admin','verified',$3)",
        [k.question, k.answer, k.showInFaq],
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
await client.connect();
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

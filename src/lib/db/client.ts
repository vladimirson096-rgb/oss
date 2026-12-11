import "server-only";
import { neon } from "@neondatabase/serverless";
import { drizzle as drizzleNeon } from "drizzle-orm/neon-http";
import { drizzle as drizzlePg } from "drizzle-orm/node-postgres";
import pg from "pg";
import * as schema from "./schema";

type DB = ReturnType<typeof drizzleNeon<typeof schema>>;

let instance: DB | null = null;

/**
 * Neon HTTP driver for Neon URLs (production), node-postgres for local Postgres (tests, CI).
 * Both expose the same Drizzle query API.
 */
export function db(): DB {
  if (instance) return instance;
  const url = process.env.DATABASE_URL;
  if (!url) throw new Error("DATABASE_URL is not set");
  if (/neon\.tech/.test(url)) {
    instance = drizzleNeon(neon(url), { schema });
  } else {
    const pool = new pg.Pool({ connectionString: url, max: 5 });
    instance = drizzlePg(pool, { schema }) as unknown as DB;
  }
  return instance;
}

export { schema };

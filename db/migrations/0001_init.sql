CREATE EXTENSION IF NOT EXISTS pg_trgm;

DO $$ BEGIN
  CREATE TYPE product_category AS ENUM ('implant', 'instrument', 'equipment');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;
DO $$ BEGIN
  CREATE TYPE kb_source AS ENUM ('admin', 'ai');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;
DO $$ BEGIN
  CREATE TYPE kb_status AS ENUM ('verified', 'unverified');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;
DO $$ BEGIN
  CREATE TYPE answer_source AS ENUM ('kb', 'ai', 'fallback');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;
DO $$ BEGIN
  CREATE TYPE channel AS ENUM ('web', 'telegram');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;
DO $$ BEGIN
  CREATE TYPE lead_status AS ENUM ('new', 'in_progress', 'closed');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

CREATE TABLE IF NOT EXISTS site_content (
  key text PRIMARY KEY,
  value jsonb NOT NULL,
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS products (
  id serial PRIMARY KEY,
  slug text NOT NULL UNIQUE,
  category product_category NOT NULL,
  name text NOT NULL,
  brand text NOT NULL DEFAULT '',
  description text NOT NULL DEFAULT '',
  specs jsonb NOT NULL DEFAULT '{}'::jsonb,
  price_uzs bigint NOT NULL CHECK (price_uzs >= 0),
  diameter_mm numeric(3,1),
  in_stock boolean NOT NULL DEFAULT true,
  sort integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS kb_entries (
  id serial PRIMARY KEY,
  question text NOT NULL,
  answer text NOT NULL,
  source kb_source NOT NULL DEFAULT 'admin',
  status kb_status NOT NULL DEFAULT 'verified',
  show_in_faq boolean NOT NULL DEFAULT false,
  hits integer NOT NULL DEFAULT 0,
  search tsvector GENERATED ALWAYS AS (to_tsvector('russian', question)) STORED,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS kb_entries_search_idx ON kb_entries USING gin (search);
CREATE INDEX IF NOT EXISTS kb_entries_question_trgm_idx ON kb_entries USING gin (question gin_trgm_ops);

CREATE TABLE IF NOT EXISTS chat_messages (
  id serial PRIMARY KEY,
  session_id text NOT NULL,
  question text NOT NULL,
  answer text NOT NULL,
  source answer_source NOT NULL,
  kb_entry_id integer REFERENCES kb_entries(id) ON DELETE SET NULL,
  channel channel NOT NULL DEFAULT 'web',
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS chat_messages_created_idx ON chat_messages (created_at DESC);
CREATE INDEX IF NOT EXISTS chat_messages_session_idx ON chat_messages (session_id);

CREATE TABLE IF NOT EXISTS leads (
  id serial PRIMARY KEY,
  name text NOT NULL,
  phone text NOT NULL,
  message text NOT NULL DEFAULT '',
  product_id integer REFERENCES products(id) ON DELETE SET NULL,
  channel channel NOT NULL DEFAULT 'web',
  telegram_user text,
  status lead_status NOT NULL DEFAULT 'new',
  telegram_sent boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS leads_created_idx ON leads (created_at DESC);

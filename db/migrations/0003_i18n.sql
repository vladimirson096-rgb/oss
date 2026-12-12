-- Russian stays in the base columns; Uzbek translations live next to them.
-- json (not jsonb) keeps the order of spec keys.
ALTER TABLE products ADD COLUMN IF NOT EXISTS i18n json NOT NULL DEFAULT '{}';

ALTER TABLE kb_entries ADD COLUMN IF NOT EXISTS locale text NOT NULL DEFAULT 'ru';
ALTER TABLE kb_entries DROP CONSTRAINT IF EXISTS kb_entries_locale_check;
ALTER TABLE kb_entries ADD CONSTRAINT kb_entries_locale_check CHECK (locale IN ('ru', 'uz'));

-- Full-text config per language: Russian stemmer; Uzbek has none in Postgres, so 'simple'.
DROP INDEX IF EXISTS kb_entries_search_idx;
ALTER TABLE kb_entries DROP COLUMN IF EXISTS search;
ALTER TABLE kb_entries ADD COLUMN search tsvector GENERATED ALWAYS AS (
  to_tsvector(
    CASE locale WHEN 'uz' THEN 'simple'::regconfig ELSE 'russian'::regconfig END,
    question
  )
) STORED;
CREATE INDEX IF NOT EXISTS kb_entries_search_idx ON kb_entries USING gin (search);
CREATE INDEX IF NOT EXISTS kb_entries_locale_idx ON kb_entries (locale);

ALTER TABLE chat_messages ADD COLUMN IF NOT EXISTS locale text NOT NULL DEFAULT 'ru';
ALTER TABLE leads ADD COLUMN IF NOT EXISTS locale text NOT NULL DEFAULT 'ru';

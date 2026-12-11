-- jsonb reorders object keys; json keeps the order the manager typed the specs in.
ALTER TABLE products ALTER COLUMN specs DROP DEFAULT;
ALTER TABLE products ALTER COLUMN specs TYPE json USING specs::json;
ALTER TABLE products ALTER COLUMN specs SET DEFAULT '{}'::json;

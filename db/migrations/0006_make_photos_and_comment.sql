-- A finished project can have a comment and up to three photos (lib/makes-db.ts). `photos` is a list of the same small
-- JPEGs as `photo`, which stays as the first of them; a row from before has only that.
ALTER TABLE sewing_makes ADD COLUMN IF NOT EXISTS photos jsonb;
ALTER TABLE sewing_makes ADD COLUMN IF NOT EXISTS comment text;

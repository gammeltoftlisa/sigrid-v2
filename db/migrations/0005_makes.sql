-- What someone says about a finished project: how it went (1–5) and their own photo of it, so both follow them across
-- devices (lib/makes-db.ts). The photo is a small JPEG as a data URL. Deleted with the rest of their sewing.
CREATE TABLE IF NOT EXISTS sewing_makes (
  user_id text NOT NULL,
  garment_id text NOT NULL,
  rating integer CHECK (rating BETWEEN 1 AND 5),
  photo text,
  updated_at timestamptz NOT NULL,
  PRIMARY KEY (user_id, garment_id)
);

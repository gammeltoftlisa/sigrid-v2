-- What people who finished a pattern say about it, shown to everyone on its page (lib/reviews-db.ts). One per person and
-- pattern. `author_name` is the name it was posted under: a first name and an initial. A review Sigrid has taken down
-- keeps its row with `hidden_at`, so its author can be told.
CREATE TABLE IF NOT EXISTS reviews (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id text NOT NULL,
  garment_id text NOT NULL,
  rating integer NOT NULL CHECK (rating BETWEEN 1 AND 5),
  comment text,
  author_name text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  hidden_at timestamptz,
  UNIQUE (user_id, garment_id)
);
CREATE INDEX IF NOT EXISTS reviews_by_garment ON reviews (garment_id, created_at DESC);

-- Who has reported a review, once each. Goes with the review.
CREATE TABLE IF NOT EXISTS review_reports (
  review_id uuid NOT NULL REFERENCES reviews (id) ON DELETE CASCADE,
  user_id text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (review_id, user_id)
);

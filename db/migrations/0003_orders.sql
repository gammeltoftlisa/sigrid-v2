-- Orders: everything paid in one checkout, kept so Sigrid can order each shop's part by hand (lib/server/orders.ts).
-- One row per Stripe checkout. `lines` holds the priced order (pattern, each shop's things and delivery), `address`
-- where the parcels go. Status: open (checkout started), paid, failed. `notified_at` is set once the order email is sent.
CREATE TABLE IF NOT EXISTS orders (
  id           text PRIMARY KEY,
  user_id      text NOT NULL,
  session_id   text UNIQUE,
  status       text NOT NULL DEFAULT 'open',
  total_cents  integer NOT NULL,
  lines        jsonb NOT NULL,
  address      jsonb,
  email        text,
  created_at   timestamptz NOT NULL DEFAULT now(),
  paid_at      timestamptz,
  notified_at  timestamptz
);
CREATE INDEX IF NOT EXISTS orders_user ON orders (user_id, created_at DESC);

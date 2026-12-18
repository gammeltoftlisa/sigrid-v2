-- Order numbers: Sigrid's own number for every order sent (#1001, #1002 …), the one to quote and look up. Given when
-- Pay is pressed, so checkouts that are never sent use none. The shops' own order numbers are theirs, never shown.
CREATE SEQUENCE IF NOT EXISTS order_number START 1001;
ALTER TABLE orders ADD COLUMN IF NOT EXISTS number bigint UNIQUE;
-- Orders paid before this get theirs in the order they were paid
UPDATE orders SET number = 1000 + r.n
  FROM (SELECT id, row_number() OVER (ORDER BY paid_at, created_at) AS n FROM orders WHERE status = 'paid' AND number IS NULL) r
  WHERE orders.id = r.id;
SELECT setval('order_number', (SELECT COALESCE(MAX(number), 1000) FROM orders));

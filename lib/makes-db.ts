import { getSql } from './db'
import type { Make, MakeStamp } from './make-types'
import { TooMuchData } from './sewing-db'

// One account can't fill the database with photos
const MAX_MAKES = 200

type Row = Record<string, unknown>
const iso = (value: unknown) => new Date(value as string).toISOString()

export async function listMakeStamps(userId: string): Promise<MakeStamp[]> {
  const rows = (await getSql()`SELECT garment_id, updated_at FROM sewing_makes WHERE user_id = ${userId}`) as Row[]
  return rows.map((r) => ({ garmentId: r.garment_id as string, updatedAt: iso(r.updated_at) }))
}

const toMake = (r: Row): Make => ({
  garmentId: r.garment_id as string,
  rating: r.rating as number | null,
  // From before there were several: only the one
  photos: (r.photos as string[] | null) ?? (r.photo ? [r.photo as string] : []),
  comment: r.comment as string | null,
  updatedAt: iso(r.updated_at),
})

export async function readMake(userId: string, garmentId: string): Promise<Make | null> {
  const rows = (await getSql()`SELECT garment_id, rating, photo, photos, comment, updated_at FROM sewing_makes
    WHERE user_id = ${userId} AND garment_id = ${garmentId}`) as Row[]
  return rows[0] ? toMake(rows[0]) : null
}

export async function readMakes(userId: string): Promise<Make[]> {
  return ((await getSql()`SELECT garment_id, rating, photo, photos, comment, updated_at FROM sewing_makes WHERE user_id = ${userId} ORDER BY updated_at`) as Row[]).map(toMake)
}

/**
 * Saves one on the account and returns what the account now has. The newest wins, whichever device it came from, and
 * nothing older than a data deletion comes back: then the answer is null (see mergeSewing).
 */
export async function saveMakeOnAccount(userId: string, make: Make): Promise<Make | null> {
  const sql = getSql()
  const [count] = (await sql`SELECT count(*)::int AS others FROM sewing_makes WHERE user_id = ${userId} AND garment_id <> ${make.garmentId}`) as Row[]
  if ((count.others as number) >= MAX_MAKES) throw new TooMuchData()
  // A device whose clock runs fast mustn't win every later change
  const at = new Date(Math.min(new Date(make.updatedAt).getTime(), Date.now())).toISOString()
  // Takes the profile row first, as mergeSewing and eraseSewing do, so an erase can't slip in between
  await sql.transaction([
    sql`INSERT INTO sewing_profiles (user_id, last_seen_at) VALUES (${userId}, now())
      ON CONFLICT (user_id) DO UPDATE SET last_seen_at = now()`,
    sql`INSERT INTO sewing_makes (user_id, garment_id, rating, photo, photos, comment, updated_at)
      SELECT ${userId}, ${make.garmentId}::text, ${make.rating}::int, ${make.photos[0] ?? null}::text, ${JSON.stringify(make.photos)}::jsonb, ${make.comment}::text, ${at}::timestamptz
      WHERE ${at}::timestamptz > COALESCE((SELECT erased_at FROM sewing_profiles WHERE user_id = ${userId}), '-infinity'::timestamptz)
      ON CONFLICT (user_id, garment_id) DO UPDATE
      SET rating = excluded.rating, photo = excluded.photo, photos = excluded.photos, comment = excluded.comment, updated_at = excluded.updated_at
      WHERE excluded.updated_at > sewing_makes.updated_at`,
  ])
  return readMake(userId, make.garmentId)
}

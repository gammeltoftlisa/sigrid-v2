import { getSql } from './db'
import { REVIEWS_PER_PAGE, type RatingSummary, type Review, type ReviewDraft, type ReviewPage } from './review-types'

type Row = Record<string, unknown>

const toSummary = (row: Row): RatingSummary => ({ count: row.count as number, average: row.average === null ? null : Number(row.average) })

/** A pattern's reviews, newest first, from `skip` on, with the average of all of them and your own */
export async function readReviews(userId: string, garmentId: string, skip = 0): Promise<ReviewPage> {
  const sql = getSql()
  const [summary, rows, own] = (await Promise.all([
    sql`SELECT count(*)::int AS count, avg(rating)::float AS average FROM reviews WHERE garment_id = ${garmentId} AND hidden_at IS NULL`,
    sql`SELECT id, author_name, rating, comment, created_at, user_id = ${userId} AS yours,
        EXISTS (SELECT 1 FROM review_reports WHERE review_id = reviews.id AND user_id = ${userId}) AS reported
      FROM reviews WHERE garment_id = ${garmentId} AND hidden_at IS NULL
      ORDER BY created_at DESC, id LIMIT ${REVIEWS_PER_PAGE} OFFSET ${skip}`,
    sql`SELECT author_name, rating, comment, hidden_at FROM reviews WHERE garment_id = ${garmentId} AND user_id = ${userId}`,
  ])) as Row[][]
  return {
    ...toSummary(summary[0]),
    reviews: rows.map((r): Review => ({
      id: r.id as string,
      name: r.author_name as string,
      rating: r.rating as number,
      comment: r.comment as string | null,
      at: new Date(r.created_at as string).toISOString(),
      yours: r.yours as boolean,
      reported: r.reported as boolean,
    })),
    mine: own[0]
      ? { name: own[0].author_name as string, rating: own[0].rating as number, comment: own[0].comment as string | null, hidden: own[0].hidden_at !== null }
      : null,
  }
}

/** Every review of these patterns as one average: a maker's */
export async function readRating(garmentIds: string[]): Promise<RatingSummary> {
  const [row] = (await getSql()`SELECT count(*)::int AS count, avg(rating)::float AS average
    FROM reviews WHERE garment_id = ANY(${garmentIds}::text[]) AND hidden_at IS NULL`) as Row[]
  return toSummary(row)
}

/** Whether this person has sewn every step, now or before starting again: the last step's own record stays */
export async function hasFinished(userId: string, garmentId: string, steps: number): Promise<boolean> {
  if (steps < 1) return false
  const [row] = (await getSql()`SELECT
    EXISTS (SELECT 1 FROM sewing_projects WHERE user_id = ${userId} AND garment_id = ${garmentId} AND completed_until >= ${steps})
    OR EXISTS (SELECT 1 FROM sewing_steps WHERE user_id = ${userId} AND garment_id = ${garmentId} AND step = ${steps - 1}) AS finished`) as Row[]
  return row.finished as boolean
}

/** Posts it, or changes the one already there. One that was taken down stays down. */
export async function postReview(userId: string, name: string, draft: ReviewDraft) {
  await getSql()`INSERT INTO reviews (user_id, garment_id, rating, comment, author_name)
    VALUES (${userId}, ${draft.garmentId}, ${draft.rating}, ${draft.comment}, ${name})
    ON CONFLICT (user_id, garment_id) DO UPDATE
    SET rating = excluded.rating, comment = excluded.comment, author_name = excluded.author_name, updated_at = now()`
}

export async function deleteReview(userId: string, garmentId: string) {
  await getSql()`DELETE FROM reviews WHERE user_id = ${userId} AND garment_id = ${garmentId}`
}

export type ReportedReview = { id: string; garmentId: string; name: string; rating: number; comment: string | null }

/** Keeps a report. Answers with the review the first time this person reports it, and null after that or when it's gone. */
export async function reportReview(userId: string, reviewId: string): Promise<ReportedReview | null> {
  const [row] = (await getSql()`WITH kept AS (
      INSERT INTO review_reports (review_id, user_id)
      SELECT id, ${userId}::text FROM reviews WHERE id = ${reviewId}::uuid AND user_id <> ${userId}
      ON CONFLICT DO NOTHING RETURNING review_id
    )
    SELECT id, garment_id, author_name, rating, comment FROM reviews JOIN kept ON kept.review_id = reviews.id`) as Row[]
  return row
    ? { id: row.id as string, garmentId: row.garment_id as string, name: row.author_name as string, rating: row.rating as number, comment: row.comment as string | null }
    : null
}

/** Your reviews, for the copy of your data */
export async function listOwnReviews(userId: string) {
  const rows = (await getSql()`SELECT garment_id, rating, comment, author_name, created_at, updated_at FROM reviews WHERE user_id = ${userId} ORDER BY created_at`) as Row[]
  return rows.map((r) => ({
    pattern: r.garment_id as string,
    rating: r.rating as number,
    comment: r.comment as string | null,
    postedAs: r.author_name as string,
    postedAt: new Date(r.created_at as string).toISOString(),
    updatedAt: new Date(r.updated_at as string).toISOString(),
  }))
}

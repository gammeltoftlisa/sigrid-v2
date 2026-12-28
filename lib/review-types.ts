import { z } from 'zod'

import { garmentIdSchema, MAX_COMMENT } from './make-types'

/** What the browser sends to post a review. The name it stands under comes from the account, on the server. */
export const reviewSchema = z.strictObject({
  garmentId: garmentIdSchema,
  rating: z.number().int().min(1).max(5),
  comment: z.string().trim().max(MAX_COMMENT).nullable().transform((text) => text || null),
})
export type ReviewDraft = z.infer<typeof reviewSchema>

export type RatingSummary = { count: number; average: number | null }

/** A review as anyone sees it: never who wrote it beyond the name it was posted under */
export type Review = { id: string; name: string; rating: number; comment: string | null; at: string; yours: boolean; reported: boolean }

export type ReviewPage = RatingSummary & {
  reviews: Review[]
  /** Your own, also when Sigrid has taken it down */
  mine: { name: string; rating: number; comment: string | null; hidden: boolean } | null
}

export const REVIEWS_PER_PAGE = 10

/** The name a review stands under: "Lisa G.", the first name and the last name's initial */
export function reviewName(first?: string | null, last?: string | null): string {
  const given = first?.trim()
  if (!given) return 'Sigrid sewer'
  const initial = last?.trim() ? ` ${[...last.trim()][0].toUpperCase()}.` : ''
  return given + initial
}

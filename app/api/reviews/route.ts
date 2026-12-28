import { auth, currentUser } from '@clerk/nextjs/server'

import { getPatternsByCreator, isCatalogGarment } from '@/lib/data'
import { findGuide } from '@/lib/guides'
import { garmentIdSchema } from '@/lib/make-types'
import { paymentsEnabled } from '@/lib/payments'
import { rateLimit } from '@/lib/rate-limit'
import { reviewName, reviewSchema } from '@/lib/review-types'
import { deleteReview, hasFinished, postReview, readRating, readReviews } from '@/lib/reviews-db'
import { hasEntitlement } from '@/lib/server/entitlements'
import { errorMessage, logEvent } from '@/lib/server/log'

const headers = { 'Cache-Control': 'no-store' }
const refuse = (error: string, status: number) => Response.json({ error }, { status, headers })

async function allowed(kind: 'read' | 'write') {
  const { userId } = await auth()
  if (!userId) return { refused: refuse('Log in first', 401) }
  const limit = rateLimit(`reviews:${kind}:${userId}`, kind === 'read' ? 120 : 20, 60_000)
  if (!limit.ok) return { refused: Response.json({ error: 'Too many tries' }, { status: 429, headers: { ...headers, 'Retry-After': String(limit.retryAfter) } }) }
  return { userId }
}

const failed = (op: string, error: unknown) => {
  logEvent('error', op, { error: errorMessage(error) })
  return refuse('The reviews didn’t answer', 502)
}

/** ?garment=id: that pattern's reviews, from `skip` on. ?maker=id: the average over all their patterns. */
export async function GET(request: Request) {
  const { userId, refused } = await allowed('read')
  if (refused) return refused
  const query = new URL(request.url).searchParams
  const maker = query.get('maker')
  const garment = garmentIdSchema.safeParse(query.get('garment'))
  const skip = Number(query.get('skip') ?? 0)
  try {
    if (maker) return Response.json(await readRating(getPatternsByCreator(maker).map((p) => p.garmentId)), { headers })
    if (!garment.success || !Number.isInteger(skip) || skip < 0 || skip > 100_000) return refuse('That isn’t valid', 400)
    return Response.json(await readReviews(userId, garment.data, skip), { headers })
  } catch (error) {
    return failed('reviews.read', error)
  }
}

/** Posts your review, or changes it: only of a pattern that's yours and that you've sewn to the last step */
export async function PUT(request: Request) {
  const { userId, refused } = await allowed('write')
  if (refused) return refused
  const parsed = reviewSchema.safeParse(await request.json().catch(() => null))
  if (!parsed.success) return refuse('That isn’t valid', 400)
  const { garmentId } = parsed.data
  // A studio pattern lives in one browser, so there's no page anyone else could read it on
  if (!isCatalogGarment(garmentId)) return refuse('No such pattern', 404)
  try {
    const [owns, finished] = await Promise.all([
      paymentsEnabled ? hasEntitlement(userId, garmentId) : true,
      hasFinished(userId, garmentId, findGuide(garmentId)?.steps.length ?? 0),
    ])
    if (!owns || !finished) return refuse('Not finished', 403)
    const user = await currentUser()
    await postReview(userId, reviewName(user?.firstName, user?.lastName), parsed.data)
    return Response.json(await readReviews(userId, garmentId), { headers })
  } catch (error) {
    return failed('reviews.post', error)
  }
}

/** Takes your own review away */
export async function DELETE(request: Request) {
  const { userId, refused } = await allowed('write')
  if (refused) return refused
  const garment = garmentIdSchema.safeParse(new URL(request.url).searchParams.get('garment'))
  if (!garment.success) return refuse('That isn’t valid', 400)
  try {
    await deleteReview(userId, garment.data)
    return Response.json(await readReviews(userId, garment.data), { headers })
  } catch (error) {
    return failed('reviews.delete', error)
  }
}

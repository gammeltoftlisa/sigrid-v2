import { auth } from '@clerk/nextjs/server'
import { z } from 'zod'

import { getCatalogItem } from '@/lib/data'
import { rateLimit } from '@/lib/rate-limit'
import { reportReview } from '@/lib/reviews-db'
import { errorMessage, logEvent } from '@/lib/server/log'
import { mailSigrid } from '@/lib/server/mail'

const headers = { 'Cache-Control': 'no-store' }

/** Someone says a review needs a look: kept once per person, and emailed to Sigrid */
export async function POST(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { userId } = await auth()
  if (!userId) return Response.json({ error: 'Log in first' }, { status: 401, headers })
  const limit = rateLimit(`reviews:report:${userId}`, 10, 60_000)
  if (!limit.ok) return Response.json({ error: 'Too many tries' }, { status: 429, headers: { ...headers, 'Retry-After': String(limit.retryAfter) } })
  const id = z.uuid().safeParse((await params).id)
  if (!id.success) return Response.json({ error: 'No such review' }, { status: 404, headers })

  let review
  try {
    review = await reportReview(userId, id.data)
  } catch (error) {
    logEvent('error', 'reviews.report', { error: errorMessage(error) })
    return Response.json({ error: 'Could not report it' }, { status: 502, headers })
  }
  if (review) {
    try {
      const sent = await mailSigrid({
        key: `review-report-${review.id}-${Date.now()}`,
        subject: 'A review was reported',
        text: [
          `Pattern: ${getCatalogItem(review.garmentId)?.name ?? review.garmentId}`,
          `By: ${review.name}, ${review.rating} of 5 stars`,
          '',
          review.comment ?? '(no words)',
          '',
          'To take it down, run this in the database:',
          `UPDATE reviews SET hidden_at = now() WHERE id = '${review.id}';`,
        ].join('\n'),
      })
      // Never the words or the name: only which one to look at
      if (!sent) logEvent('warn', 'reviews.reported', { reviewId: review.id })
    } catch (error) {
      // The report itself is kept, so the person needn't try again
      logEvent('error', 'reviews.report_mail', { reviewId: review.id, error: errorMessage(error) })
    }
  }
  return Response.json({ ok: true }, { headers })
}

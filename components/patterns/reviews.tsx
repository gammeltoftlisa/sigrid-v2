'use client'

import { useEffect, useState } from 'react'
import { useUser } from '@clerk/nextjs'
import { IconCircleCheck, IconStarFilled } from '@tabler/icons-react'
import { toast } from 'sonner'

import { Byline } from '@/components/patterns/creator-avatar'
import { Panel } from '@/components/patterns/panel'
import { Button } from '@/components/ui/button'
import { Empty, EmptyDescription, EmptyHeader, EmptyTitle } from '@/components/ui/empty'
import { Stars } from '@/components/ui/rating'
import { Skeleton } from '@/components/ui/skeleton'
import { Spinner } from '@/components/ui/spinner'
import { StatusMessage } from '@/components/patterns/status-message'
import { creators } from '@/lib/data'
import { useMake } from '@/lib/makes'
import { formatDay } from '@/lib/orders'
import { reviewName, type RatingSummary, type Review } from '@/lib/review-types'
import { deleteReview, hasMoreReviews, loadMoreReviews, loadReviews, postReview, readMakerRating, reportReview, ReviewError, useReviews } from '@/lib/reviews'
import type { Garment } from '@/lib/types'

/** "4.6 · 12 reviews" */
export const ratingText = ({ average, count }: RatingSummary) =>
  average === null ? 'No reviews yet' : `${average.toFixed(1)} · ${count} ${count === 1 ? 'review' : 'reviews'}`

/** A maker's average over all their patterns, or null until it's known */
export function useMakerRating(makerId: string): RatingSummary | null {
  const [found, setFound] = useState<{ makerId: string; rating: RatingSummary } | null>(null)
  useEffect(() => {
    let left = false
    readMakerRating(makerId).then((rating) => !left && setFound({ makerId, rating })).catch(() => {})
    return () => {
      left = true
    }
  }, [makerId])
  return found?.makerId === makerId ? found.rating : null
}

/** Under a pattern's name and price: the average, down to the reviews. Not there until someone has said something. */
export function RatingLink({ garmentId }: { garmentId: string }) {
  const { page } = useReviews(garmentId)
  if (!page?.count) return null
  return (
    <a href="#reviews" className="flex w-fit items-center gap-1.5 text-foreground underline-offset-4 hover:underline">
      <IconStarFilled aria-hidden className="size-4" />
      <span className="tabular-nums">{ratingText(page)}</span>
    </a>
  )
}

/** Who a review is about: the maker, the designer the pattern comes from, or Sigrid for its own */
export function ReviewedMaker({ garment }: { garment: Garment }) {
  const maker = garment.creatorId ? creators.find((c) => c.id === garment.creatorId) : null
  return <Byline name={maker?.handle ?? garment.credit?.name ?? 'Sigrid'} image={maker ? undefined : garment.credit?.image} />
}

/** Said right by the review while you write it: that everyone can read it, and under which name */
export function PublicLine({ garmentId }: { garmentId: string }) {
  const { page } = useReviews(garmentId)
  const { user } = useUser()
  const mine = page?.mine
  return (
    <p aria-live="polite" className="flex items-center gap-1.5 text-xs text-muted-foreground">
      {mine?.hidden ? (
        'Sigrid has taken this review down, so only you can see it.'
      ) : mine ? (
        <>
          <IconCircleCheck aria-hidden className="size-4 shrink-0 text-success" />
          Posted on the pattern’s page as {mine.name}
        </>
      ) : (
        `Shown on the pattern’s page as ${reviewName(user?.firstName, user?.lastName)}`
      )}
    </p>
  )
}

/** Posts what you've written, or what you've changed since. Nothing is shown to anyone before it's pressed. */
export function PostReviewButton({ garmentId, ...props }: { garmentId: string } & Pick<React.ComponentProps<typeof Button>, 'size' | 'variant' | 'className'>) {
  const { page, posting } = useReviews(garmentId)
  const { user } = useUser()
  const draft = useMake(garmentId)
  const mine = page?.mine
  const same =
    !!mine && mine.rating === (draft?.rating ?? null) && mine.comment === (draft?.comment ?? null) && mine.name === reviewName(user?.firstName, user?.lastName)

  const post = () =>
    postReview(garmentId).catch((error) => {
      const unfinished = error instanceof ReviewError && error.status === 403
      toast.error(
        unfinished
          ? 'Your review isn’t posted, because we can’t see on your account that this pattern is yours and finished. What you wrote is still here.'
          : 'Your review isn’t posted. This is usually a connection problem. What you wrote is still here.',
        { action: { label: 'Try again', onClick: () => void post() } },
      )
    })

  return (
    <Button {...props} disabled={posting || same} onClick={() => void post()}>
      {posting && <Spinner />}
      Post review
    </Button>
  )
}

/**
 * What people who finished the pattern say about it, on its page: the newest first, ten at a time.
 *
 *   Reviews                      ★ 4.6 · 12 reviews
 *   From people who finished the pattern.
 *   ★★★★☆  Lisa G.                          Report
 *   28 December 2026
 *   The zip was easier than I thought.
 */
export function Reviews({ garmentId }: { garmentId: string }) {
  const { status, page } = useReviews(garmentId)
  const [loadingMore, setLoadingMore] = useState(false)

  const more = async () => {
    setLoadingMore(true)
    try {
      await loadMoreReviews(garmentId)
    } catch {
      toast.error('More reviews didn’t load. This is usually a connection problem.', { action: { label: 'Try again', onClick: () => void more() } })
    } finally {
      setLoadingMore(false)
    }
  }

  return (
    <div id="reviews" className="scroll-mt-4">
      <Panel
        label="Reviews"
        description="From people who finished the pattern."
        meta={page?.count ? <span className="flex items-center gap-1.5"><IconStarFilled aria-hidden className="size-4" />{ratingText(page)}</span> : undefined}
      >
        {status === 'failed' ? (
          <StatusMessage status="error" title="The reviews didn’t load" action={<Button size="sm" variant="outline" onClick={() => void loadReviews(garmentId)}>Try again</Button>}>
            This is usually a connection problem.
          </StatusMessage>
        ) : !page ? (
          <Skeleton className="h-20 w-full" />
        ) : page.reviews.length === 0 ? (
          <Empty>
            <EmptyHeader>
              <EmptyTitle>No reviews yet</EmptyTitle>
              <EmptyDescription>Finish the pattern to write the first.</EmptyDescription>
            </EmptyHeader>
          </Empty>
        ) : (
          <>
            <ul className="divide-rounded flex flex-col">
              {page.reviews.map((review) => (
                <ReviewRow key={review.id} garmentId={garmentId} review={review} />
              ))}
            </ul>
            {hasMoreReviews(page) && (
              <Button variant="outline" className="w-fit" disabled={loadingMore} onClick={() => void more()}>
                {loadingMore && <Spinner />}
                Show more
              </Button>
            )}
          </>
        )}
      </Panel>
    </div>
  )
}

function ReviewRow({ garmentId, review }: { garmentId: string; review: Review }) {
  const [busy, setBusy] = useState(false)

  const run = async (task: () => Promise<unknown>, failed: string) => {
    setBusy(true)
    try {
      await task()
      return true
    } catch {
      toast.error(`${failed} This is usually a connection problem.`, { action: { label: 'Try again', onClick: () => void (review.yours ? remove() : report()) } })
      return false
    } finally {
      setBusy(false)
    }
  }
  const report = async () => {
    if (await run(() => reportReview(garmentId, review.id), 'The review isn’t reported.')) toast('Reported. We’ll read the review and take it down if it breaks our terms.')
  }
  const remove = async () => {
    if (await run(() => deleteReview(garmentId), 'Your review isn’t deleted, so it still shows.')) toast('Your review is deleted.')
  }

  return (
    <li className="flex flex-col gap-2 py-4 first:pt-0 last:pb-0">
      <div className="flex items-start justify-between gap-3">
        <div className="flex min-w-0 flex-col gap-1">
          <Stars value={review.rating} />
          <p className="flex flex-wrap items-baseline gap-x-2 text-sm">
            <span className="font-medium">{review.name}</span>
            <time dateTime={review.at} className="text-xs text-muted-foreground">{formatDay(review.at)}</time>
          </p>
        </div>
        {review.yours ? (
          <Button variant="destructive" size="sm" disabled={busy} onClick={() => void remove()}>Delete</Button>
        ) : (
          <Button variant="ghost" size="sm" disabled={busy || review.reported} aria-label={`Report the review by ${review.name}`} onClick={() => void report()}>
            {review.reported ? 'Reported' : 'Report'}
          </Button>
        )}
      </div>
      {review.comment && <p className="max-w-prose text-sm break-words whitespace-pre-line">{review.comment}</p>}
    </li>
  )
}

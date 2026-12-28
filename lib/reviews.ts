'use client'

import { useEffect, useSyncExternalStore } from 'react'

import { loadMake, saveMake } from './makes'
import { REVIEWS_PER_PAGE, type RatingSummary, type ReviewPage } from './review-types'
import { flushSewing } from './sewing-sync'

/**
 * A pattern's reviews, the same for everything on screen that shows them: the average under the price, the list, and
 * your own while you write it. What you write is a draft in your record of the project (lib/makes.ts), which only you
 * see, until you post it.
 */
export type ReviewsState = {
  status: 'loading' | 'ready' | 'failed'
  page: ReviewPage | null
  posting: boolean
  /** Post was pressed without stars */
  needsStars: boolean
}

const EMPTY: ReviewsState = { status: 'loading', page: null, posting: false, needsStars: false }
const states = new Map<string, ReviewsState>()
const screens = new Set<() => void>()

const stateOf = (garmentId: string) => states.get(garmentId) ?? EMPTY
function change(garmentId: string, part: Partial<ReviewsState>) {
  states.set(garmentId, { ...stateOf(garmentId), ...part })
  screens.forEach((redraw) => redraw())
}
function subscribe(redraw: () => void) {
  screens.add(redraw)
  return () => void screens.delete(redraw)
}

export class ReviewError extends Error {
  constructor(readonly status: number) {
    super(`Reviews ${status}`)
  }
}

async function ask<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`/api/reviews${path}`, { cache: 'no-store', signal: AbortSignal.timeout(20_000), ...init })
  if (!res.ok) throw new ReviewError(res.status)
  return (await res.json()) as T
}

const of = (garmentId: string) => `?garment=${encodeURIComponent(garmentId)}`

export async function loadReviews(garmentId: string) {
  if (!stateOf(garmentId).page) change(garmentId, { status: 'loading' })
  try {
    change(garmentId, { status: 'ready', page: await ask<ReviewPage>(of(garmentId)) })
  } catch {
    // What's already on screen stays
    if (!stateOf(garmentId).page) change(garmentId, { status: 'failed' })
  }
}

/** Ten more under the ones that show */
export async function loadMoreReviews(garmentId: string) {
  const shown = stateOf(garmentId).page?.reviews ?? []
  const next = await ask<ReviewPage>(`${of(garmentId)}&skip=${shown.length}`)
  // One posted meanwhile pushes the rest along, so the same one can come twice
  const known = new Set(shown.map((r) => r.id))
  change(garmentId, { page: { ...next, reviews: [...shown, ...next.reviews.filter((r) => !known.has(r.id))] } })
}
export const hasMoreReviews = (page: ReviewPage) => page.reviews.length < page.count && page.reviews.length >= REVIEWS_PER_PAGE

/** Posts your draft. False when there are no stars yet, which then shows under them. */
export async function postReview(garmentId: string): Promise<boolean> {
  const draft = loadMake(garmentId)
  if (!draft?.rating) {
    change(garmentId, { needsStars: true })
    return false
  }
  change(garmentId, { posting: true, needsStars: false })
  try {
    // The server checks that the last step is done, so it has to know about it first
    await flushSewing()
    const page = await ask<ReviewPage>('', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ garmentId, rating: draft.rating, comment: draft.comment }),
    })
    change(garmentId, { status: 'ready', page })
    return true
  } finally {
    change(garmentId, { posting: false })
  }
}

/** Takes your review away from the page. What you wrote stays with you as a draft. */
export async function deleteReview(garmentId: string) {
  const mine = stateOf(garmentId).page?.mine
  const page = await ask<ReviewPage>(of(garmentId), { method: 'DELETE' })
  const draft = loadMake(garmentId)
  if (mine && !draft?.rating) saveMake(garmentId, { rating: mine.rating, comment: draft?.comment ?? mine.comment })
  change(garmentId, { page })
}

export async function reportReview(garmentId: string, reviewId: string) {
  await ask(`/${encodeURIComponent(reviewId)}/report`, { method: 'POST' })
  const page = stateOf(garmentId).page
  if (page) change(garmentId, { page: { ...page, reviews: page.reviews.map((r) => (r.id === reviewId ? { ...r, reported: true } : r)) } })
}

/** `enabled` false for a pattern nobody else can see (one from the studio): nothing is asked for */
export function useReviews(garmentId: string, enabled = true): ReviewsState {
  const state = useSyncExternalStore(subscribe, () => stateOf(garmentId), () => EMPTY)
  useEffect(() => {
    if (enabled) void loadReviews(garmentId)
  }, [garmentId, enabled])
  return state
}

export const clearStars = (garmentId: string) => {
  if (stateOf(garmentId).needsStars) change(garmentId, { needsStars: false })
}

export const readMakerRating = (makerId: string) => ask<RatingSummary>(`?maker=${encodeURIComponent(makerId)}`)

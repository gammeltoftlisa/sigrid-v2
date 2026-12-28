import { PGlite } from '@electric-sql/pglite'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'

import { setSqlForTests } from '@/lib/db'
import { reviewName, reviewSchema } from '@/lib/review-types'
import { deleteReview, hasFinished, postReview, readRating, readReviews, reportReview } from '@/lib/reviews-db'
import { eraseSewing, mergeSewing } from '@/lib/sewing-db'

import { applyMigrations } from './migrations'
import { pgliteSql } from './pglite-sql'

const bag = 'toiletry-bag'
const draft = (rating = 5, comment: string | null = 'Clear steps', garmentId = bag) => ({ garmentId, rating, comment })

describe('reviews of a pattern', () => {
  let pg: PGlite
  beforeEach(async () => {
    pg = new PGlite()
    await applyMigrations(pg)
    setSqlForTests(pgliteSql(pg))
  })
  afterEach(async () => {
    setSqlForTests(null)
    await pg.close()
  })

  it('are read by everyone, without saying whose account they come from', async () => {
    await postReview('a', 'Lisa G.', draft(5))
    await postReview('b', 'Mia', draft(4, null))
    const page = await readReviews('b', bag)
    expect(page).toMatchObject({ count: 2, average: 4.5, mine: { rating: 4, hidden: false } })
    expect(page.reviews.map((r) => [r.name, r.yours])).toEqual(expect.arrayContaining([['Lisa G.', false], ['Mia', true]]))
    expect(JSON.stringify(page)).not.toContain('user')
  })

  it('are one per person: posting again changes it', async () => {
    await postReview('a', 'Lisa G.', draft(5))
    await postReview('a', 'Lisa G.', draft(3, 'On second thought'))
    expect(await readReviews('a', bag)).toMatchObject({ count: 1, average: 3, reviews: [{ comment: 'On second thought' }] })
  })

  it('come ten at a time, each once', async () => {
    for (let i = 0; i < 12; i++) await postReview(`u${i}`, 'Mia', draft())
    const first = await readReviews('x', bag)
    const rest = await readReviews('x', bag, 10)
    expect([first.reviews.length, rest.reviews.length]).toEqual([10, 2])
    expect(new Set([...first.reviews, ...rest.reviews].map((r) => r.id)).size).toBe(12)
  })

  it('that are taken down count for nobody, and stay down when changed', async () => {
    await postReview('a', 'Lisa G.', draft(1))
    await pg.query(`UPDATE reviews SET hidden_at = now()`)
    await postReview('a', 'Lisa G.', draft(5))
    expect(await readReviews('a', bag)).toMatchObject({ count: 0, average: null, reviews: [], mine: { hidden: true } })
    expect(await readRating([bag])).toEqual({ count: 0, average: null })
  })

  it('give a maker one average over all their patterns', async () => {
    await postReview('a', 'Lisa G.', draft(5, null, 'one'))
    await postReview('a', 'Lisa G.', draft(2, null, 'two'))
    await postReview('a', 'Lisa G.', draft(1, null, 'someone-elses'))
    expect(await readRating(['one', 'two'])).toEqual({ count: 2, average: 3.5 })
    expect(await readRating([])).toEqual({ count: 0, average: null })
  })

  it('can be reported once by each person, never by their author', async () => {
    await postReview('a', 'Lisa G.', draft(5))
    const { id } = (await readReviews('b', bag)).reviews[0]
    expect(await reportReview('a', id)).toBeNull()
    expect(await reportReview('b', id)).toMatchObject({ id, name: 'Lisa G.' })
    expect(await reportReview('b', id)).toBeNull()
    expect((await readReviews('b', bag)).reviews[0].reported).toBe(true)
    expect((await readReviews('c', bag)).reviews[0].reported).toBe(false)
  })

  it('go when their author takes them away or deletes their sewing', async () => {
    await postReview('a', 'Lisa G.', draft())
    await postReview('b', 'Mia', draft())
    await reportReview('b', (await readReviews('b', bag)).reviews.find((r) => !r.yours)!.id)
    await deleteReview('a', bag)
    await eraseSewing('b')
    expect((await readReviews('c', bag)).count).toBe(0)
  })

  it('need the last step done, and starting again doesn’t undo that', async () => {
    const at = new Date().toISOString()
    const sewn = (completedUntil: number, step: number) =>
      mergeSewing('a', { projects: [{ garmentId: bag, size: 'M', completedUntil, updatedAt: new Date().toISOString() }], activity: [{ garmentId: bag, step, action: 'sew', at }], size: null })
    expect(await hasFinished('a', bag, 25)).toBe(false)
    await sewn(24, 23)
    expect(await hasFinished('a', bag, 25)).toBe(false)
    await sewn(25, 24)
    expect(await hasFinished('a', bag, 25)).toBe(true)
    await sewn(0, 0)
    expect(await hasFinished('a', bag, 25)).toBe(true)
    expect(await hasFinished('b', bag, 25)).toBe(false)
    // A pattern without a guide can't be finished
    expect(await hasFinished('a', bag, 0)).toBe(false)
  })
})

describe('what a review holds', () => {
  it('needs stars; words are up to you', () => {
    expect(reviewSchema.safeParse({ garmentId: bag, rating: null, comment: 'Nice' }).success).toBe(false)
    expect(reviewSchema.parse({ garmentId: bag, rating: 4, comment: '  ' }).comment).toBeNull()
  })

  it('stands under a first name and an initial, never the whole name', () => {
    expect(reviewName('Lisa', 'gammel')).toBe('Lisa G.')
    expect(reviewName('Lisa', '')).toBe('Lisa')
    expect(reviewName(null, 'Gammel')).toBe('Sigrid sewer')
  })
})

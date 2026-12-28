import { PGlite } from '@electric-sql/pglite'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { setSqlForTests } from '@/lib/db'
import { makeSchema, type Make } from '@/lib/make-types'
import { loadMake, saveMake } from '@/lib/makes'
import { listMakeStamps, readMake, saveMakeOnAccount } from '@/lib/makes-db'
import { eraseSewing } from '@/lib/sewing-db'

import { installFakeStorage } from './fake-storage'
import { applyMigrations } from './migrations'
import { pgliteSql } from './pglite-sql'

const photo = 'data:image/jpeg;base64,/9j/4AAQ'
const at = (msAgo: number) => new Date(Date.now() - msAgo).toISOString()
const make = (change: Partial<Make> = {}): Make => ({ garmentId: 'toiletry-bag', rating: 4, photos: [photo], comment: 'Mind the zip', updatedAt: at(60_000), ...change })

describe('a record of a finished project, on the account', () => {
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

  it('keeps the newest, whichever device it came from, and is only yours', async () => {
    const newest = make({ rating: 5, updatedAt: at(1000) })
    await saveMakeOnAccount('a', newest)
    expect(await saveMakeOnAccount('a', make())).toEqual(newest)
    expect(await listMakeStamps('a')).toEqual([{ garmentId: 'toiletry-bag', updatedAt: newest.updatedAt }])
    expect(await readMake('b', 'toiletry-bag')).toBeNull()
  })

  it('reads a row from before there were several photos', async () => {
    await pg.query(`INSERT INTO sewing_makes (user_id, garment_id, rating, photo, updated_at) VALUES ('a', 'old', 3, $1, now())`, [photo])
    expect(await readMake('a', 'old')).toMatchObject({ rating: 3, photos: [photo], comment: null })
  })

  it('goes with the rest when the data is deleted, and an older copy cannot bring it back', async () => {
    await saveMakeOnAccount('a', make())
    await eraseSewing('a')
    expect(await readMake('a', 'toiletry-bag')).toBeNull()
    expect(await saveMakeOnAccount('a', make())).toBeNull()
  })

  it('a clock that runs fast does not win every later change', async () => {
    const saved = await saveMakeOnAccount('a', make({ updatedAt: at(-3_600_000) }))
    expect(new Date(saved!.updatedAt).getTime()).toBeLessThanOrEqual(Date.now())
  })
})

describe('a record of a finished project, in the browser', () => {
  beforeEach(() => { installFakeStorage() })

  it('changes one thing and keeps the rest', () => {
    saveMake('a', { rating: 3 })
    saveMake('a', { photos: [photo], comment: 'Easy' })
    expect(loadMake('a')).toMatchObject({ rating: 3, photos: [photo], comment: 'Easy' })
    saveMake('a', { rating: null })
    expect(loadMake('a')).toMatchObject({ rating: null, photos: [photo], comment: 'Easy' })
  })

  it('reads one saved when there was a single photo', () => {
    const old = { garmentId: 'toiletry-bag', rating: 4, updatedAt: at(0) }
    expect(makeSchema.parse({ ...old, photo })).toEqual({ ...old, photos: [photo], comment: null })
    expect(makeSchema.parse({ ...old, photo: null }).photos).toEqual([])
  })

  it('has room for three photos', () => {
    expect(makeSchema.safeParse(make({ photos: [photo, photo, photo] })).success).toBe(true)
    expect(makeSchema.safeParse(make({ photos: [photo, photo, photo, photo] })).success).toBe(false)
  })

  it.each([['data:image/svg+xml;base64,PHN2Zz4='], ['https://example.com/a.jpg'], ['data:image/jpeg;base64,"><script>']])('turns away %s as a photo', (bad) => {
    expect(makeSchema.safeParse(make({ photos: [bad] })).success).toBe(false)
  })
})

describe('syncing them', () => {
  beforeEach(() => { installFakeStorage(); vi.resetModules() })
  afterEach(() => { vi.unstubAllGlobals() })

  it('sends what is newer here, fetches what is newer there, and forgets what was deleted', async () => {
    const account = new Map([['there', make({ garmentId: 'there' })]])
    const put: string[] = []
    vi.stubGlobal('window', { addEventListener() {}, removeEventListener() {}, dispatchEvent() {} })
    vi.stubGlobal('fetch', async (url: string, init?: RequestInit) => {
      if (url === '/api/sewing') return Response.json({ projects: [], activity: [], size: null })
      if (init?.method === 'PUT') {
        const m = JSON.parse(init.body as string) as Make
        put.push(m.garmentId)
        if (m.garmentId === 'deleted') return Response.json(null)
        account.set(m.garmentId, m)
        return Response.json(m)
      }
      const id = url.split('garment=')[1]
      return Response.json(id ? account.get(id) : [...account.values()].map(({ garmentId, updatedAt }) => ({ garmentId, updatedAt })))
    })
    const makes = await import('@/lib/makes')
    const sync = await import('@/lib/sewing-sync')
    makes.storeMake(make({ garmentId: 'here' }))
    makes.storeMake(make({ garmentId: 'deleted' }))
    sync.setSewingUser('a')
    await sync.flushSewing()
    expect(put.sort()).toEqual(['deleted', 'here'])
    expect(makes.listMakes().map((m) => m.garmentId).sort()).toEqual(['here', 'there'])
    // Logging out takes them off this browser
    sync.setSewingUser(null)
    expect(makes.listMakes()).toEqual([])
  })
})

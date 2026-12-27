import { existsSync } from 'node:fs'
import { describe, expect, it, vi } from 'vitest'

vi.mock('server-only', () => ({}))

import { films, guideFilms, filmSrc, filmStill, getFilm } from '@/lib/films'
import { garmentGuides } from '@/lib/guides'

describe('the films', () => {
  it('has every film and still, for light and dark', () => {
    const files = [...films, ...guideFilms].flatMap(({ id }) => [filmSrc(id), filmStill(id), filmSrc(id, true), filmStill(id, true)])
    expect(files.filter((f) => !existsSync(`public${f}`))).toEqual([])
  })

  it('has every film a guide step points at', () => {
    const missing = garmentGuides.flatMap((g) => g.steps.flatMap((s) => (s.films ?? []).filter((id) => !getFilm(id)).map((id) => `${g.garmentId} ${s.id}: ${id}`)))
    expect(missing).toEqual([])
  })
})

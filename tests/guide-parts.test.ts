import { existsSync } from 'node:fs'
import { describe, expect, it, vi } from 'vitest'

vi.mock('server-only', () => ({}))

import { garmentGuides } from '@/lib/guides'
import { partsBefore, partSrc, partStart, rowAt, rowPictures, shelfAt } from '@/lib/guide-parts'

const bag = garmentGuides.find((g) => g.garmentId === 'toiletry-bag')!
const at = (n: number) => shelfAt(bag.steps, n - 1).map((p) => p.id).sort().join(' ')

describe('the shelf', () => {
  it('holds what you have made and are not working with', () => {
    expect([1, 2, 3, 4, 5, 6, 9, 14, 15, 17, 19, 20, 21, 23, 24].map(at)).toEqual([
      '', 'outer', 'lining outer', 'lining outer wadding', 'lining outer tabs wadding', 'binding lining tabs wadding', 'binding tabs', 'binding tabs', 'bag binding', 'binding', 'bag', '', 'binding', '', '',
    ])
  })

  it('only uses parts that exist, and has a name and pictures for each', () => {
    for (const { steps, parts = [] } of garmentGuides) {
      steps.forEach((step, i) => {
        const have = partsBefore(steps, i).map((p) => p.id)
        expect(step.uses?.filter((id) => !have.includes(id)) ?? []).toEqual([])
        for (const id of step.leaves ?? []) {
          expect(parts.map((p) => p.id)).toContain(id)
          for (const dark of [false, true]) for (const near of [false, true]) expect(existsSync(`public${partSrc(step, id, { dark, near })}`)).toBe(true)
        }
      })
    }
  })

  it('knows where a part fetched on its own lies when the film begins', () => {
    bag.steps.forEach((step, i) => {
      const fetched = i ? shelfAt(bag.steps, i - 1).filter(({ id }) => step.uses?.includes(id)) : []
      if (fetched.length === 1 && step.uses?.length === 1) expect(partStart(step, fetched[0].id)).toBeDefined()
    })
  })
})

it('keeps the parts in the order they were first made, and what was put together where its first part stood', () => {
  const guide = garmentGuides.find((g) => g.garmentId === 'toiletry-bag')!
  const ids = (i: number) => shelfAt(guide.steps, i, guide.parts).map(({ id }) => id)
  expect(ids(5)).toEqual(['lining', 'wadding', 'tabs', 'binding'])
  expect(ids(14)).toEqual(['bag', 'binding'])
})

describe('the squares', () => {
  const row = (n: number) => rowAt(bag.steps, n - 1, bag.parts).map((s) => `${s.id}${s.state === 'out' ? '…' : ''}`).join(' ')
  it('shows what the step makes and what it uses as open squares', () => {
    expect(row(1)).toBe('outer…')
    expect(row(2)).toBe('outer lining…')
    expect(row(6)).toBe('outer… lining wadding tabs binding')
  })
  it('has the parts apart until they are put together', () => {
    expect(row(9)).toBe('outer… lining… wadding… tabs binding')
    expect(row(10)).toBe('bag… tabs binding')
  })
})

it('pictures a part on the row that first names it', () => {
  const at = (n: number) => rowPictures(bag.steps, n - 1, bag.parts).map((row) => row.map((p) => p.id).join('+'))
  expect(at(2)).toEqual(['lining', '', ''])
  expect(at(7)).toEqual(['outer', '', ''])
  expect(at(9)).toEqual(['lining', 'wadding', 'outer', ''])
  expect(at(20)).toEqual(['', 'binding', '', 'bag'])
  bag.steps.forEach((_, i) => expect(at(i + 1).join('')).not.toBe(''))
})

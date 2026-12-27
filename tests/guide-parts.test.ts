import { existsSync } from 'node:fs'
import { describe, expect, it, vi } from 'vitest'

vi.mock('server-only', () => ({}))

import { garmentGuides } from '@/lib/guides'
import { partsBefore, partSrc, partStart, shelfAt } from '@/lib/guide-parts'

const bag = garmentGuides.find((g) => g.garmentId === 'toiletry-bag')!
const at = (n: number) => shelfAt(bag.steps, n - 1).map((p) => p.id).sort().join(' ')

describe('the shelf', () => {
  it('holds what you have made and are not working with', () => {
    expect([1, 2, 3, 6, 11, 12, 14, 16, 17, 18, 20, 21].map(at)).toEqual([
      '', 'outer tabs', 'binding lining tabs wadding', 'binding tabs', 'binding tabs', 'bag binding', 'binding', 'bag', '', 'binding', '', '',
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

it('puts the part you worked on last furthest to the right', () => {
  const guide = garmentGuides.find((g) => g.garmentId === 'toiletry-bag')!
  const ids = (i: number) => shelfAt(guide.steps, i, guide.parts).map(({ id }) => id)
  expect(ids(2)).toEqual(['tabs', 'lining', 'wadding', 'binding'])
  expect(ids(11)).toEqual(['binding', 'bag'])
})

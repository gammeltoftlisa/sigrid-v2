import { describe, expect, it, vi } from 'vitest'

vi.mock('server-only', () => ({}))

import { fillSteps } from '@/lib/guide-values'
import { garmentGuides } from '@/lib/guides'
import type { StandardSize } from '@/lib/types'

const sized = garmentGuides.flatMap((g) => (Object.keys(g.values ?? {}) as StandardSize[]).flatMap((size) => fillSteps(g, size).filter((s) => s.measures).map((s) => ({ size, ...s }))))

describe('the measurements over a film', () => {
  it('are the size’s own, and the same as in the step’s text', () => {
    expect(sized.length).toBeGreaterThan(0)
    for (const s of sized) for (const m of s.measures!) expect(s.instruction, `${s.title} ${s.size}`).toContain(`**${m.text}**`)
  })

  it('lie inside the picture, straight, and never more than two at once', () => {
    for (const { measures = [] } of sized) {
      for (const { from, to, at } of measures) {
        expect(from[0] === to[0] || from[1] === to[1]).toBe(true)
        expect(Math.min(...from) > 0 && to[0] < 1280 && to[1] < 960).toBe(true)
        expect(measures.filter((m) => m.at[0] <= at[0] && m.at[1] > at[0]).length).toBeLessThanOrEqual(2)
      }
    }
  })
})

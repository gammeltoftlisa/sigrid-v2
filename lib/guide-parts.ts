import drawn from './films/parts.json'
import type { SewingStep2D } from './types'

/** Where a part lies in a film, in the film's own 1280 × 960: left, top, width, height */
export type PartBox = [number, number, number, number]
type Leaves = { size: [number, number]; box?: PartBox; near?: boolean }
const films = drawn as unknown as Record<string, { starts: Record<string, PartBox>; leaves: Record<string, Leaves> }>

/** A part as it looked after the step it was last worked on in */
export interface PartState {
  id: string
  /** Index of that step */
  step: number
}

/** What you have before a step, whether it's used in it or not: each part as the steps before left it */
export function partsBefore(steps: SewingStep2D[], index: number): PartState[] {
  const have = new Map<string, number>()
  steps.slice(0, Math.max(0, index)).forEach((step, i) => {
    step.uses?.forEach((id) => have.delete(id))
    step.leaves?.forEach((id) => have.set(id, i))
  })
  return [...have].map(([id, step]) => ({ id, step }))
}

/** What's been made and put aside while you do a step, the latest you worked on last. From the same step: as the guide lists its parts */
export function shelfAt(steps: SewingStep2D[], index: number, parts: { id: string }[] = []) {
  const place = (id: string) => parts.findIndex((part) => part.id === id)
  return partsBefore(steps, index)
    .filter(({ id }) => !steps[index]?.uses?.includes(id))
    .sort((a, b) => a.step - b.step || place(a.id) - place(b.id))
}

const drawing = (step: SewingStep2D | undefined, id: string) => films[step?.films?.at(-1) ?? '']?.leaves[id]

/** The part's picture, cut out of its film (design/objects/films/parts.mjs). `near`: the close look small sizes need for something long and thin */
export function partSrc(step: SewingStep2D, id: string, { dark, near }: { dark?: boolean; near?: boolean } = {}) {
  const [guide, film] = step.films!.at(-1)!.split('/')
  return `/films/${guide}/parts/${film}-${id}${near && drawing(step, id)?.near ? '-near' : ''}${dark ? '-dark' : ''}.webp`
}
export const partSize = (step: SewingStep2D, id: string) => drawing(step, id)?.size ?? [1, 1]
/** Where the part lies when the step's film ends, and when it begins. Nothing when it isn't in the picture then */
export const partEnd = (step: SewingStep2D, id: string) => drawing(step, id)?.box
export const partStart = (step: SewingStep2D, id: string): PartBox | undefined => films[step.films?.[0] ?? '']?.starts[id]

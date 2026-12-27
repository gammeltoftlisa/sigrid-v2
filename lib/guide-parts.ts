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

type Part = { id: string; name?: string; also?: string }

/** What a part is called as a step left it. It keeps the name a step gave it until another gives it a new one */
export const partName = (steps: SewingStep2D[], parts: Part[] = [], id: string, step: number) =>
  steps.slice(0, step + 1).findLast((s) => s.names?.[id])?.names?.[id] ?? parts.find((part) => part.id === id)?.name

/** Everything you have before a step, in the order you first made it, so a part keeps its place however often you go back to it. From the same step: as the guide lists its parts. What was put together stands where the first of its parts stood */
function haveAt(steps: SewingStep2D[], index: number, parts: Part[] = []) {
  const place = (id: string) => parts.findIndex((part) => part.id === id)
  const made = (id: string) => steps.findIndex((step) => step.leaves?.includes(id))
  const order = (a: string, b: string) => made(a) - made(b) || place(a) - place(b)
  const first = (id: string): string => {
    const joined = joinedBy(steps[made(id)])
    return joined && !joined.from.includes(id) && joined.into === id ? first([...joined.from].sort(order)[0]) : id
  }
  return partsBefore(steps, index).sort((a, b) => order(first(a.id), first(b.id)))
}

/** What's been made and put aside while you do a step */
export const shelfAt = (steps: SewingStep2D[], index: number, parts?: Part[]) => haveAt(steps, index, parts).filter(({ id }) => !steps[index]?.uses?.includes(id))

/**
 * A square on the shelf. `kept`: the part lies in it. `out`: a faint picture, since the part isn't in it: with an ink
 * line it's on the table now, dashed (`goal`) it's what this step makes. On the way: `picked`, the ink line is there and
 * the part is about to be taken out; `ready`, fading to white while the part is in the air; and `join`, about to become
 * one with another.
 */
export interface Square extends PartState {
  state: 'kept' | 'picked' | 'out' | 'ready' | 'join'
  goal?: boolean
}

/** What a step puts together: the parts that stop being parts of their own, and the one they become */
export function joinedBy(step: SewingStep2D | undefined): { from: string[]; into: string } | undefined {
  const from = step?.uses?.filter((id) => !step.leaves?.includes(id)) ?? []
  const into = step?.leaves?.[0]
  return from.length && into ? { from, into } : undefined
}

/** The shelf while you do a step: what you have, then what this step makes. Parts put together become a part first when they are one */
export function rowAt(steps: SewingStep2D[], index: number, parts: Part[] = []): Square[] {
  const step = steps[index]
  const have = haveAt(steps, index, parts)
  const goals = joinedBy(step) ? [] : parts.filter(({ id }) => step?.leaves?.includes(id) && !have.some((h) => h.id === id))
  return [
    ...have.map((h): Square => ({ ...h, state: step?.uses?.includes(h.id) ? 'out' : 'kept' })),
    ...goals.map(({ id }): Square => ({ id, step: index, state: 'out', goal: true })),
  ]
}

/** The rows of a step's text: one action each */
export const textRows = (text: string) => text.split('\n').map((row) => row.trim()).filter(Boolean)

/** The parts to picture beside a step's rows: each one where the step first names it. A step about one part it doesn't name shows it on the first row */
export function rowPictures(steps: SewingStep2D[], index: number, parts: Part[] = []): PartState[][] {
  const rows = textRows(steps[index]?.instruction ?? '')
  const pictures: PartState[][] = rows.map(() => [])
  const inHand = rowAt(steps, index, parts).filter((s) => s.state === 'out')
  for (const { id, step } of inHand) {
    const part = parts.find((p) => p.id === id)
    const words = [partName(steps, parts, id, step), part?.name, part?.also].filter((w) => w !== undefined).map((w) => w.replace(/s$/, ''))
    const named = rows.findIndex((row) => new RegExp(`\\b(${words.join('|')})s?\\b`, 'i').test(row))
    pictures[named < 0 && inHand.length === 1 ? 0 : named]?.push({ id, step })
  }
  return pictures
}

const drawing = (step: SewingStep2D | undefined, id: string) => films[step?.films?.at(-1) ?? '']?.leaves[id]

/** The part's picture, cut out of its film (design/objects/films/parts.mjs). `near`: the close look small sizes need for something long and thin */
export function partSrc(step: SewingStep2D, id: string, { dark, near }: { dark?: boolean; near?: boolean } = {}) {
  const [guide, film] = step.films!.at(-1)!.split('/')
  return `/films/${guide}/parts/${film}-${id}${near && drawing(step, id)?.near ? '-near' : ''}${dark ? '-dark' : ''}.webp`
}
export const partSize = (step: SewingStep2D, id: string) => drawing(step, id)?.size ?? [1, 1]
/** Where the part lies when the step's film ends (every film ends with all the step made), and when it begins. Nothing when it isn't in the picture then */
export const partEnd = (step: SewingStep2D, id: string) => drawing(step, id)?.box
export const partStart = (step: SewingStep2D, id: string): PartBox | undefined => films[step.films?.[0] ?? '']?.starts[id]
/** Where the part lies when a step begins. A film that says nothing of its own begins just as the step before ended */
export function startAt(steps: SewingStep2D[], index: number, id: string): PartBox | undefined {
  const starts = films[steps[index]?.films?.[0] ?? '']?.starts
  if (!starts || Object.keys(starts).length) return starts?.[id]
  const before = steps[index - 1]
  return before?.leaves?.includes(id) ? partEnd(before, id) : undefined
}

'use client'

import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { animate } from 'motion/react'

import { hop } from '@/components/patterns/hop'
import { ease } from '@/components/patterns/reveal'
import { useDark } from '@/hooks/use-dark'
import { useMediaQuery } from '@/hooks/use-media-query'
import { getFilms } from '@/lib/films'
import { joinedBy, partEnd, partsBefore, partSize, partSrc, rowAt, startAt, type PartBox, type Square } from '@/lib/guide-parts'
import type { GarmentGuide, SewingStep2D } from '@/lib/types'
import { GuideFilm } from './GuideFilm'
import { JOIN, PartsShelf } from './PartsShelf'

type Rect = { x: number; y: number; w: number; h: number }
/** One part on its way: into its square, or into the picture, out of its square (`shelved`) or from where the step before left it */
type Flight = { id: string; step: number; to: 'shelf' | 'film'; shelved?: boolean }
type Shown = {
  step: number
  flights: Flight[]
  /** The shelf on the way there, when it isn't yet the step's own; `after`: once what was put together has become one */
  row?: Square[]
  after?: Square[]
  joining?: Record<string, number>
  landed: string[]
  settled?: boolean
}

const FILM = { w: 1280, h: 960 }
/** Where a square is right now in the bench, even while the row is closing a gap */
const within = (el: HTMLElement, root: HTMLElement): Rect => {
  const a = el.getBoundingClientRect()
  const b = root.getBoundingClientRect()
  return { x: a.x - b.x, y: a.y - b.y, w: a.width, h: a.height }
}
/** The picture's place inside a square */
const padded = ({ x, y, w, h }: Rect): Rect => ({ x: x + 7, y: y + 7, w: w - 14, h: h - 14 })
/** How far each square that leaves the row has to go to the one it becomes, which stands last in the new row */
const joinTo = (root: HTMLElement, after: Square[]) => {
  const squares = [...root.querySelectorAll<HTMLElement>('[data-square]')]
  const first = squares[0]
  if (!first) return {}
  const gap = parseFloat(getComputedStyle(first.parentElement!).columnGap) || 0
  const width = (id: string) => squares.find((s) => s.dataset.square === id)?.offsetWidth ?? first.querySelector('button')!.offsetWidth
  const into = after.at(-1)!.id
  const middle = after.slice(0, -1).reduce((x, { id }) => x + width(id) + gap, 0) + width(into) / 2
  return Object.fromEntries(squares.filter((s) => !after.some(({ id }) => id === s.dataset.square)).map((s) => [s.dataset.square!, middle - s.offsetLeft - s.offsetWidth / 2]))
}
const wait = (ms: number) => new Promise((r) => setTimeout(r, ms))
const inside = (el: HTMLElement): Rect => ({ x: el.offsetLeft, y: el.offsetTop, w: el.offsetWidth, h: el.offsetHeight })
/** The transform that puts a picture of this size in the middle of a place, as big as fits. It's moved by its centre */
const fit = ([w, h]: [number, number], r: Rect) => {
  const scale = Math.min(r.w / w, r.h / h)
  return { x: r.x + (r.w - w) / 2, y: r.y + (r.h - h) / 2, scale }
}

/**
 * The sewing table beside the step card: the parts you've put aside (PartsShelf) over the film of what you're doing.
 *
 * Going to another step moves the parts the way you would, one thing at a time. First what's done for now is put
 * aside: its dashed square turns white and the part hops into it from where it lies in the film, the same hop as a photo
 * into the bag. What was put together becomes one first: the squares slide into one, and the new part hops into that.
 * Only then is what's needed taken out: it leaves its square dashed, comes down and lands where the film begins with it.
 * When a step puts several together they come down together, so you see what becomes one: to their places in the
 * film's first picture, or side by side when the film brings some of them in itself. Then the film plays.
 * It's the difference between two steps that moves, so it works in both directions. Nothing flies with reduced motion.
 *
 * A guide that doesn't say what its parts are has just the film.
 */
export function GuideBench({ steps, parts, viewStep, still = false, onPick }: { steps: SewingStep2D[]; parts?: GarmentGuide['parts']; viewStep: number; still?: boolean; onPick: (step: number) => void }) {
  const root = useRef<HTMLDivElement>(null)
  const stage = useRef<HTMLDivElement>(null)
  const calm = useMediaQuery('(prefers-reduced-motion: reduce)')
  const dark = useDark()
  // The step that's drawn, and the way there from the one before
  const [shown, setShown] = useState<Shown>({ step: viewStep, flights: [], landed: [] })
  const now = shown.step
  const step = steps[now]
  const row = shown.row ?? rowAt(steps, now, parts)
  const flying = shown.flights.length > 0

  // A new step: what goes up, what comes down
  if (viewStep !== now) {
    const plan = (): Partial<Shown> & { flights: Flight[] } => {
      if (!parts || calm || still) return { flights: [] }
      const done = steps[now]
      const next = steps[viewStep]
      const before = rowAt(steps, now, parts)
      const kept = (id: string) => before.some((s) => s.id === id && s.state === 'kept')
      // Only going on to the very next step finishes this one
      const onward = viewStep === now + 1
      const joined = onward ? joinedBy(done) : undefined
      const fresh = (id: string) => id === joined?.into || (onward && !!done.leaves?.includes(id) && !done.uses?.includes(id))
      const after = rowAt(steps, viewStep, parts).filter((s) => !s.goal)
      // Something new gets its square before anything else, even when the next step needs it straight away
      const up = after.filter(({ id, state }) => !kept(id) && (state === 'kept' || fresh(id))).map(({ id, step }): Flight => ({ id, step, to: 'shelf' }))
      const rising = (id: string) => up.some((f) => f.id === id)
      const used = partsBefore(steps, viewStep).filter(({ id }) => next.uses?.includes(id))
      const shelved = (id: string) => kept(id) || rising(id)
      // What was already in the picture only moves when something else comes to it, and stays there while others leave
      const stays = up.length ? used.filter(({ id }) => startAt(steps, viewStep, id)) : []
      const down = (used.some(({ id }) => shelved(id)) ? used : stays).map(({ id, step }): Flight => ({ id, step, to: 'film', shelved: shelved(id) }))
      if (!up.length && !down.length) return { flights: [] }
      const then = after.map((s): Square => ({ ...s, state: rising(s.id) ? 'ready' : kept(s.id) ? 'kept' : 'out' }))
      if (!joined) return { flights: [...up, ...down], row: then }
      return { flights: [...up, ...down], row: before.map((s) => (s.id === joined.into ? { ...s, state: 'ready' } : joined.from.includes(s.id) ? { ...s, state: 'join' } : s)), after: then }
    }
    setShown({ step: viewStep, landed: [], ...plan() })
  }

  const { flights, after } = shown
  useLayoutEffect(() => {
    const at = stage.current
    const box = root.current
    if (!flights.length || !at || !box) return
    let off = false
    const running: { stop: () => void }[] = []

    // The film's picture inside its room, and a place in it
    const room = inside(at)
    const video = at.querySelector('video')
    const view = { ...room, h: video?.offsetHeight ?? room.h }
    const { scale } = fit([FILM.w, FILM.h], view)
    const frame = { x: view.x + (view.w - FILM.w * scale) / 2, y: view.y + (view.h - FILM.h * scale) / 2, scale }
    const place = ([x, y, w, h]: PartBox): Rect => ({ x: frame.x + x * frame.scale, y: frame.y + y * frame.scale, w: w * frame.scale, h: h * frame.scale })
    // Side by side across the picture
    const beside = (i: number, n: number): Rect => {
      const w = (FILM.w - 160) / n
      return place([80 + w * i + 24, 200, w - 48, 560])
    }
    const fly = async (el: HTMLElement, to: ReturnType<typeof fit>, duration: number, delay = 0) => {
      const a = animate(el, to, { duration, delay, ease })
      running.push(a)
      await a
    }

    const ups = flights.filter((f) => f.to === 'shelf')
    const downs = flights.filter((f) => f.to === 'film')
    const el = (f: Flight) => box.querySelector<HTMLElement>(`[data-flight="${f.to}-${f.id}"]`)
    const put = (node: HTMLElement, t: ReturnType<typeof fit>) => animate(node, t, { duration: 0 })
    const size = (f: Flight) => partSize(steps[f.step], f.id)

    const go = async () => {
      // What you just made lies as the film left it. When it doesn't end with all of it in the picture: side by side
      const spread = ups.some((f) => !partEnd(steps[f.step], f.id))
      flights.forEach((f) => {
        const node = el(f)
        if (!node) return
        const end = partEnd(steps[f.step], f.id)
        const from = f.to === 'shelf' && spread ? beside(ups.indexOf(f), ups.length) : end ? place(end) : beside(0, 1)
        put(node, fit(size(f), from))
      })
      // The pictures first, so nothing flies empty; a slow line doesn't hold the step up
      await Promise.race([Promise.all(flights.map((f) => (el(f) as HTMLImageElement | null)?.decode().catch(() => {}))), wait(400)])
      if (off) return
      const show = (list: Flight[]) => list.forEach((f) => { const node = el(f); if (node) node.style.visibility = 'visible' })
      // What waits on the shelf stays in its square until it's its turn
      show(flights.filter((f) => !f.shelved))

      // 1. What you made shows for a moment while its square turns white. What was put together becomes one square
      if (ups.length) await wait(500)
      if (off) return
      if (after) {
        setShown((s) => ({ ...s, row: after, joining: joinTo(box, after) }))
        await wait(JOIN * 1000 + 150)
        if (off) return
      }
      // Then it hops in, one after another
      await Promise.all(ups.map(async (f, i) => {
        const node = el(f)
        const tile = box.querySelector<HTMLElement>(`[data-part="${f.id}"]`)
        if (!node || !tile) return
        await wait(i * 180)
        if (off) return
        const t = within(tile, box)
        const end = partEnd(steps[f.step], f.id)
        const from = fit(size(f), spread || !end ? beside(ups.indexOf(f), ups.length) : place(end))
        const [, h] = size(f)
        const { keyframes, transition } = hop(from, fit(size(f), padded(t)), { height: h * from.scale, middle: box.getBoundingClientRect().y + from.y + h / 2 })
        const a = animate(node, keyframes, transition)
        running.push(a)
        await a
        if (off) return
        node.style.visibility = 'hidden'
        setShown((s) => ({ ...s, landed: [...s.landed, f.id], row: s.row?.map((q) => (q.id === f.id ? { ...q, state: 'kept' } : q)) }))
      }))
      if (off) return
      // A breath, so the two are never mixed up
      if (ups.length && downs.length) await wait(450)
      if (off) return

      // 2. Take out what's needed: it lifts out of its square, which stays, dashed, until it's back
      downs.forEach((f) => {
        const node = el(f)
        const tile = f.shelved && box.querySelector<HTMLElement>(`[data-part="${f.id}"]`)
        if (node && tile) put(node, fit(size(f), padded(within(tile, box))))
      })
      show(downs)
      setShown((s) => ({ ...s, row: undefined, joining: undefined }))
      // All of them lie in the film's first picture: straight to their places. If not, side by side first
      const several = downs.length > 1 && downs.some((f) => !startAt(steps, now, f.id))
      const down = downs.map(async (f, i) => {
        const node = el(f)
        if (!node) return
        const start = startAt(steps, now, f.id)
        if (several) {
          await fly(node, fit(size(f), beside(i, downs.length)), 0.9, i * 0.06)
          await wait(450)
          if (off) return
        }
        if (start) return fly(node, fit(size(f), place(start)), several ? 0.6 : 0.9, several ? 0.2 : 0)
        // The film brings this one in itself: it's out of the way before the other settles
        const a = animate(node, { opacity: 0 }, { duration: 0.2 })
        running.push(a)
        await a
      })
      await Promise.all(down)
      if (off) return
      // The film is there under them, in the same place: the parts give way to it softly
      setShown((s) => ({ ...s, settled: true }))
      const last = downs.map((f) => el(f)).filter((node) => node !== null)
      if (last.length) {
        const a = animate(last, { opacity: 0 }, { duration: 0.25, delay: 0.1 })
        running.push(a)
        await a
      }
      if (!off) setShown((s) => ({ ...s, flights: [], settled: false }))
    }
    void go()
    return () => {
      off = true
      running.forEach((a) => a.stop())
    }
  }, [flights, after, now, steps])

  // The pictures the next move needs, before it's asked for
  useEffect(() => {
    if (!parts || dark === undefined || calm) return
    step.leaves?.forEach((id) => { for (const near of [false, true]) new Image().src = partSrc(step, id, { dark, near }) })
    rowAt(steps, now, parts).forEach((s) => { new Image().src = partSrc(steps[s.step], s.id, { dark }) })
    // eslint-disable-next-line react-hooks/exhaustive-deps -- the row follows from the step
  }, [step, steps, parts, dark, calm])

  const films = getFilms(step.films)
  return (
    <div ref={root} className="relative flex h-full min-h-0 flex-col gap-3">
      {parts && <PartsShelf steps={steps} parts={parts} row={row} landed={shown.landed} joining={shown.joining} onPick={onPick} />}
      <div ref={stage} className="flex min-h-0 flex-1 flex-col">
        <GuideFilm key={step.id} films={films} still={still} waiting={flying && !shown.settled} />
      </div>
      {shown.flights.map((f) => {
        const [w, h] = partSize(steps[f.step], f.id)
        return (
          // eslint-disable-next-line @next/next/no-img-element -- moves by transform at its film's own size
          <img key={`${shown.step}-${f.to}-${f.id}`} data-flight={`${f.to}-${f.id}`} src={partSrc(steps[f.step], f.id, { dark })} alt="" width={w} height={h} className="part-flight film-on-page" />
        )
      })}
    </div>
  )
}

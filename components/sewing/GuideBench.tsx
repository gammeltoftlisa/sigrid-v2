'use client'

import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { animate } from 'motion/react'

import { hop } from '@/components/patterns/hop'
import { ease } from '@/components/patterns/reveal'
import { useDark } from '@/hooks/use-dark'
import { useMediaQuery } from '@/hooks/use-media-query'
import { getFilms } from '@/lib/films'
import { partEnd, partsBefore, partSize, partSrc, partStart, shelfAt, type PartBox, type PartState } from '@/lib/guide-parts'
import type { GarmentGuide, SewingStep2D } from '@/lib/types'
import { GuideFilm } from './GuideFilm'
import { PartsShelf } from './PartsShelf'

type Rect = { x: number; y: number; w: number; h: number }
/** One part on its way: to the shelf, or from it (or from the step before) into the picture */
type Flight = { id: string; step: number; to: 'shelf' | 'film'; from?: Rect }

const FILM = { w: 1280, h: 960 }
/** Where a square is right now in the bench, even while the row is closing a gap */
const within = (el: HTMLElement, root: HTMLElement): Rect => {
  const a = el.getBoundingClientRect()
  const b = root.getBoundingClientRect()
  return { x: a.x - b.x, y: a.y - b.y, w: a.width, h: a.height }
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
 * aside: a white square comes forward furthest to the right, and the part hops into it from where it lies in the film,
 * the same hop as a photo into the bag. Only when it's there is what's needed taken out: it leaves its square, comes down and lands exactly where the film begins with it.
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
  // The step that's drawn. It follows viewStep once the places of what's on the shelf now have been measured
  const [shown, setShown] = useState<{ step: number; flights: Flight[]; landed: string[]; row?: PartState[]; out?: string[]; settled?: boolean }>({ step: viewStep, flights: [], landed: [] })
  const now = shown.step
  const step = steps[now]
  // While parts are put aside the row still has what's about to be taken out, with the new ones after it
  const shelf = shown.row ?? shelfAt(steps, now, parts)
  const flying = shown.flights.length > 0

  // A new step: what goes up, what comes down
  useLayoutEffect(() => {
    if (viewStep === now) return
    const plan = (): { flights: Flight[]; row?: PartState[] } => {
      const bench = root.current
      if (!parts || calm || still || !bench) return { flights: [] }
      const tiles = new Map([...bench.querySelectorAll<HTMLElement>('[data-part]')].map((el) => [el.dataset.part, within(el, bench)]))
      const next = steps[viewStep]
      const before = shelfAt(steps, now, parts)
      const aside = shelfAt(steps, viewStep, parts).filter(({ id }) => !before.some((b) => b.id === id))
      const up = aside.map(({ id, step }): Flight => ({ id, step, to: 'shelf' }))
      const used = partsBefore(steps, viewStep).filter(({ id }) => next.uses?.includes(id))
      const fetched = used.some(({ id }) => before.some((b) => b.id === id))
      // What was already in the picture only moves when something else comes to it, and stays there while others leave
      const stays = up.length > 0 ? used.filter(({ id }) => partStart(next, id)) : []
      const down = (fetched ? used : stays).map(({ id, step }): Flight => ({ id, step, to: 'film', from: before.some((b) => b.id === id) ? tiles.get(id) : undefined }))
      return { flights: [...up, ...down], row: up.length || fetched ? [...before, ...aside] : undefined }
    }
    setShown({ step: viewStep, landed: [], ...plan() })
  }, [viewStep, now, steps, parts, calm, still])

  const { flights } = shown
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
    const el = (f: Flight) => box.querySelector<HTMLElement>(`[data-flight="${f.id}"]`)
    const put = (node: HTMLElement, t: ReturnType<typeof fit>) => animate(node, t, { duration: 0 })
    const size = (f: Flight) => partSize(steps[f.step], f.id)

    const go = async () => {
      // What you just made lies as the film left it. When it doesn't end with all of it in the picture: side by side
      const spread = ups.some((f) => !partEnd(steps[f.step], f.id))
      flights.forEach((f) => {
        const node = el(f)
        if (!node) return
        const end = partEnd(steps[f.step], f.id)
        const from = f.to === 'shelf' && spread ? beside(ups.indexOf(f), ups.length) : f.from ?? (end ? place(end) : beside(0, 1))
        put(node, fit(size(f), from))
      })
      // The pictures first, so nothing flies empty; a slow line doesn't hold the step up
      await Promise.race([Promise.all(flights.map((f) => (el(f) as HTMLImageElement | null)?.decode().catch(() => {}))), wait(400)])
      if (off) return
      const show = (list: Flight[]) => list.forEach((f) => { const node = el(f); if (node) node.style.visibility = 'visible' })
      // What waits on the shelf stays in its square until it's its turn
      show(flights.filter((f) => !f.from))

      // 1. What you made shows for a moment while its square comes forward, then it hops in, one after another
      if (ups.length) await wait(500)
      if (off) return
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
        const { keyframes, transition } = hop(from, fit(size(f), { x: t.x + 7, y: t.y + 7, w: t.w - 14, h: t.h - 14 }), { height: h * from.scale, middle: box.getBoundingClientRect().y + from.y + h / 2 })
        const a = animate(node, keyframes, transition)
        running.push(a)
        await a
        if (off) return
        node.style.visibility = 'hidden'
        setShown((s) => ({ ...s, landed: [...s.landed, f.id] }))
      }))
      if (off) return
      // A breath, so the two are never mixed up
      if (ups.length && downs.length) await wait(450)
      if (off) return

      // 2. Take out what's needed: it leaves its square, the empty square goes and the row closes
      show(downs)
      setShown((s) => ({ ...s, out: downs.map((f) => f.id) }))
      if (downs.some((f) => f.from)) setTimeout(() => !off && setShown((s) => ({ ...s, row: undefined })), 120)
      else setShown((s) => ({ ...s, row: undefined }))
      const next = steps[now]
      // All of them lie in the film's first picture: straight to their places. If not, side by side first
      const several = downs.length > 1 && downs.some((f) => !partStart(next, f.id))
      const down = downs.map(async (f, i) => {
        const node = el(f)
        if (!node) return
        const start = partStart(next, f.id)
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
  }, [flights, now, steps])

  // The pictures the next move needs, before it's asked for
  useEffect(() => {
    if (!parts || dark === undefined || calm) return
    step.leaves?.forEach((id) => { for (const near of [false, true]) new Image().src = partSrc(step, id, { dark, near }) })
    shelf.forEach((s) => { new Image().src = partSrc(steps[s.step], s.id, { dark }) })
    // eslint-disable-next-line react-hooks/exhaustive-deps -- the shelf follows from the step
  }, [step, steps, parts, dark, calm])

  const films = getFilms(step.films)
  const up = shown.flights.filter((f) => f.to === 'shelf').map((f) => f.id)
  return (
    <div ref={root} className="relative flex h-full min-h-0 flex-col gap-3">
      {parts && <PartsShelf steps={steps} parts={parts} shelf={shelf} away={[...up.filter((id) => !shown.landed.includes(id)), ...(shown.row ? shown.out ?? [] : [])]} landed={shown.landed} onPick={onPick} />}
      <div ref={stage} className="flex min-h-0 flex-1 flex-col">
        <GuideFilm key={step.id} films={films} still={still} waiting={flying && !shown.settled} />
      </div>
      {shown.flights.map((f) => {
        const [w, h] = partSize(steps[f.step], f.id)
        return (
          // eslint-disable-next-line @next/next/no-img-element -- moves by transform at its film's own size
          <img key={`${shown.step}-${f.id}`} data-flight={f.id} src={partSrc(steps[f.step], f.id, { dark })} alt="" width={w} height={h} className="part-flight film-on-page" />
        )
      })}
    </div>
  )
}

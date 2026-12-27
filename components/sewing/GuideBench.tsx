'use client'

import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { animate } from 'motion/react'

import { ease } from '@/components/patterns/reveal'
import { useDark } from '@/hooks/use-dark'
import { useMediaQuery } from '@/hooks/use-media-query'
import { getFilms } from '@/lib/films'
import { partEnd, partsBefore, partSize, partSrc, partStart, shelfAt, type PartBox } from '@/lib/guide-parts'
import type { GarmentGuide, SewingStep2D } from '@/lib/types'
import { GuideFilm } from './GuideFilm'
import { PartsShelf } from './PartsShelf'

type Rect = { x: number; y: number; w: number; h: number }
/** One part on its way: to the shelf, or from it (or from the step before) into the picture */
type Flight = { id: string; step: number; to: 'shelf' | 'film'; from?: Rect }

const FILM = { w: 1280, h: 960 }
const inside = (el: HTMLElement): Rect => ({ x: el.offsetLeft, y: el.offsetTop, w: el.offsetWidth, h: el.offsetHeight })
/** The transform that puts a picture of this size in the middle of a place, as big as fits */
const fit = ([w, h]: [number, number], r: Rect) => {
  const scale = Math.min(r.w / w, r.h / h)
  return { x: r.x + (r.w - w * scale) / 2, y: r.y + (r.h - h * scale) / 2, scale }
}

/**
 * The sewing table beside the step card: the parts you've put aside (PartsShelf) over the film of what you're doing.
 *
 * Going to another step moves the parts the way you would: one that's done for now shrinks from where it lies in the
 * film up into its square, and one that's needed comes down and lands exactly where the film begins with it. When a
 * step puts several together they all come down at once, so you see what becomes one: to their places in the film's
 * first picture, or side by side when the film brings some of them in itself. Then the film plays.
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
  const [shown, setShown] = useState<{ step: number; flights: Flight[]; landed: string[]; settled?: boolean }>({ step: viewStep, flights: [], landed: [] })
  const now = shown.step
  const step = steps[now]
  const shelf = shelfAt(steps, shown.step)
  const flying = shown.flights.length > 0

  // A new step: what goes up, what comes down
  useLayoutEffect(() => {
    if (viewStep === shown.step) return
    const plan = (): Flight[] => {
      if (!parts || calm || still || !root.current) return []
      const tiles = new Map([...root.current.querySelectorAll<HTMLElement>('[data-part]')].map((el) => [el.dataset.part, inside(el)]))
      const next = steps[viewStep]
      const nextShelf = shelfAt(steps, viewStep)
      const up = nextShelf.filter(({ id }) => !tiles.has(id)).map(({ id, step }): Flight => ({ id, step, to: 'shelf' }))
      const used = partsBefore(steps, viewStep).filter(({ id }) => next.uses?.includes(id))
      const fetched = used.some(({ id }) => tiles.has(id))
      // What was already in the picture only moves when something else comes to it
      const down = fetched ? used.map(({ id, step }): Flight => ({ id, step, to: 'film', from: tiles.get(id) })) : []
      return [...up, ...down]
    }
     
    setShown({ step: viewStep, flights: plan(), landed: [] })
  }, [viewStep, shown.step, steps, parts, calm, still])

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
    const frame = fit([FILM.w, FILM.h], view)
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
      const lostUp = ups.filter((f) => !partEnd(steps[f.step], f.id))
      const starts = new Map(ups.map((f) => {
        const end = partEnd(steps[f.step], f.id)
        return [f, end ? place(end) : beside(lostUp.indexOf(f), lostUp.length)]
      }))
      flights.forEach((f) => {
        const node = el(f)
        if (!node) return
        const end = partEnd(steps[f.step], f.id)
        const from = f.to === 'shelf' ? starts.get(f)! : f.from ?? (end ? place(end) : beside(0, 1))
        put(node, fit(size(f), from))
      })
      // The pictures first, so nothing flies empty; a slow line doesn't hold the step up
      await Promise.race([Promise.all(flights.map((f) => (el(f) as HTMLImageElement | null)?.decode().catch(() => {}))), new Promise((r) => setTimeout(r, 400))])
      if (off) return
      flights.forEach((f) => { const node = el(f); if (node) node.style.visibility = 'visible' })

      const up = ups.map(async (f, i) => {
        const node = el(f)
        const tile = box.querySelector<HTMLElement>(`[data-part="${f.id}"]`)
        if (!node || !tile) return
        const t = inside(tile)
        await fly(node, fit(size(f), { x: t.x + 6, y: t.y + 6, w: t.w - 12, h: t.h - 12 }), 0.75, i * 0.08)
        if (off) return
        node.style.visibility = 'hidden'
        setShown((s) => ({ ...s, landed: [...s.landed, f.id] }))
      })
      const wait = ups.length ? 0.45 : 0
      const next = steps[now]
      // All of them lie in the film's first picture: straight to their places. If not, side by side first
      const several = downs.length > 1 && downs.some((f) => !partStart(next, f.id))
      const down = downs.map(async (f, i) => {
        const node = el(f)
        if (!node) return
        const start = partStart(next, f.id)
        if (several) {
          await fly(node, fit(size(f), beside(i, downs.length)), 0.75, wait + i * 0.06)
          await new Promise((r) => setTimeout(r, 450))
          if (off) return
        }
        if (start) return fly(node, fit(size(f), place(start)), several ? 0.55 : 0.8, several ? 0.2 : wait)
        // The film brings this one in itself: it's out of the way before the other settles
        const a = animate(node, { opacity: 0 }, { duration: 0.2 })
        running.push(a)
        await a
      })
      await Promise.all([...up, ...down])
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
      {parts && <PartsShelf steps={steps} parts={parts} shelf={shelf} away={up.filter((id) => !shown.landed.includes(id))} onPick={onPick} />}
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

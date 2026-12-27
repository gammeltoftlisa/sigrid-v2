'use client'

import { useEffect, useLayoutEffect, useRef, useState, type Ref } from 'react'
import { animate } from 'motion/react'

import { hop, hopOut } from '@/components/patterns/hop'
import { PhotoLabel } from '@/components/patterns/photo-label'
import { useDark } from '@/hooks/use-dark'
import { useMediaQuery } from '@/hooks/use-media-query'
import { getFilms } from '@/lib/films'
import { joinedBy, partEnd, partName, partsBefore, partSize, partSrc, rowAt, startAt, type PartBox, type Square } from '@/lib/guide-parts'
import type { GarmentGuide, SewingStep2D } from '@/lib/types'
import { GuideFilm, type GuideFilmHandle } from './GuideFilm'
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
  /** …and which part that is */
  into?: string
  joining?: Record<string, number>
  /** Only the squares move: what was put together stays on the table, and becomes one on the shelf */
  merging?: boolean
  landed: string[]
  settled?: boolean
  /** The step before was wound on to its end and has rested there */
  rushed?: boolean
}

/** From side by side to its place in the film's first picture */
const GLIDE = [0.5, 0, 0.2, 1] as const
const FILM = { w: 1280, h: 960 }
/** Where a square is right now in the bench, even while the row is closing a gap */
const within = (el: HTMLElement, root: HTMLElement): Rect => {
  const a = el.getBoundingClientRect()
  const b = root.getBoundingClientRect()
  return { x: a.x - b.x, y: a.y - b.y, w: a.width, h: a.height }
}
/** The picture's place inside a square */
const padded = ({ x, y, w, h }: Rect): Rect => ({ x: x + 7, y: y + 7, w: w - 14, h: h - 14 })
/** How far each square that leaves the row has to go to the one it becomes, wherever that stands in the new row */
const joinTo = (root: HTMLElement, after: Square[], into: string) => {
  const squares = [...root.querySelectorAll<HTMLElement>('[data-square]')]
  const first = squares[0]
  if (!first) return {}
  const gap = parseFloat(getComputedStyle(first.parentElement!).columnGap) || 0
  const width = (id: string) => squares.find((s) => s.dataset.square === id)?.offsetWidth ?? first.querySelector('button')!.offsetWidth
  const middle = after.slice(0, after.findIndex(({ id }) => id === into)).reduce((x, { id }) => x + width(id) + gap, 0) + width(into) / 2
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
 * Going on to the next step first winds the film on to its end, where everything the step made lies finished, however far
 * it had come. Then the parts move the way you would move them, one thing at a time. First what's done for now is put
 * aside: the part hops into its square from where it lies in the film, the same hop as a photo into the bag, and while
 * it's in the air the dashed square fades to white with a whole line. What was put together stays on the table when the
 * next step goes on with it: only the squares slide into one, with the new name, and then the film begins. If it's done
 * for now, it hops into that square.
 * Only then, after a breath, is what's needed taken out: its square gets an ink line, and stays so for as long as you work
 * on it; the part hops out, the same hop backwards, lands where the film begins with it and lies still a moment with its
 * name under it. When a step puts several together they all hop out, one after another, so you see what becomes one: to their
 * places in the film's first picture, or side by side when the film brings some of them in itself. Then the film plays.
 * It's the difference between two steps that moves, so it works in both directions. Nothing flies with reduced motion.
 *
 * `finishing`: the last step is done. Its film winds on to the finished thing, and then `onFinished`.
 *
 * A guide that doesn't say what its parts are has just the film.
 */
export function GuideBench({ player, steps, parts, viewStep, still = false, finishing = false, onFinished, onPick }: { /** The step's film, to play from a moment */ player?: Ref<GuideFilmHandle>; steps: SewingStep2D[]; parts?: GarmentGuide['parts']; viewStep: number; still?: boolean; finishing?: boolean; onFinished?: () => void; onPick: (step: number) => void }) {
  const root = useRef<HTMLDivElement>(null)
  const stage = useRef<HTMLDivElement>(null)
  const last = useRef<HTMLCanvasElement>(null)
  // The step whose film has its first picture
  const ready = useRef(-1)
  const calm = useMediaQuery('(prefers-reduced-motion: reduce)')
  const dark = useDark()
  // The step that's drawn, and the way there from the one before
  const [shown, setShown] = useState<Shown>({ step: viewStep, flights: [], landed: [] })
  const now = shown.step
  const step = steps[now]
  const row = shown.row ?? rowAt(steps, now, parts)
  const flying = shown.flights.length > 0
  const busy = flying || !!shown.merging

  // On to the very next step: the film shows what's finished before anything moves
  const winds = !!parts && !calm && !still
  const rushing = (viewStep === now + 1 || (finishing && viewStep === now)) && !shown.rushed && !busy && winds
  // Nothing to wind on: straight there
  useEffect(() => {
    if (finishing && !winds) onFinished?.()
  }, [finishing, winds, onFinished])
  // The film's last picture stands until the parts, or the next film, are there: nothing blinks in between
  const hold = () => {
    const video = stage.current?.querySelector('video')
    const el = last.current
    if (!video?.videoWidth || !el) return
    const { x, y, w, h } = inside(video)
    el.getContext('2d')?.drawImage(video, 0, 0, FILM.w, FILM.h)
    Object.assign(el.style, { left: `${x}px`, top: `${y}px`, width: `${w}px`, height: `${h}px`, visibility: 'visible' })
  }
  const letGo = () => {
    if (last.current) last.current.style.visibility = 'hidden'
  }

  // A new step: what goes up, what comes down
  if (viewStep !== now && !rushing) {
    const plan = (): Partial<Shown> & { flights: Flight[] } => {
      if (!parts || calm || still) return { flights: [] }
      const done = steps[now]
      const next = steps[viewStep]
      const before = rowAt(steps, now, parts)
      const kept = (id: string) => before.some((s) => s.id === id && s.state === 'kept')
      // Only going on to the very next step finishes this one
      const onward = viewStep === now + 1
      const joined = onward ? joinedBy(done) : undefined
      // What was put together and is worked on straight away stays where it lies: only its squares become one
      const fresh = (id: string) => id !== joined?.into && onward && !!done.leaves?.includes(id) && !done.uses?.includes(id)
      const after = rowAt(steps, viewStep, parts).filter((s) => !s.goal)
      // Something new gets its square before anything else, even when the next step needs it straight away
      const up = after.filter(({ id, state }) => !kept(id) && (state === 'kept' || fresh(id))).map(({ id, step }): Flight => ({ id, step, to: 'shelf' }))
      const rising = (id: string) => up.some((f) => f.id === id)
      const used = partsBefore(steps, viewStep).filter(({ id }) => next.uses?.includes(id))
      const shelved = (id: string) => kept(id) || rising(id)
      // What was already in the picture only moves when something else comes to it, and stays there while others leave
      const stays = up.length ? used.filter(({ id }) => startAt(steps, viewStep, id)) : []
      const down = (used.some(({ id }) => shelved(id)) ? used : stays).map(({ id, step }): Flight => ({ id, step, to: 'film', shelved: shelved(id) }))
      if (!up.length && !down.length && !joined) return { flights: [] }
      const then = after.map((s): Square => ({ ...s, state: rising(s.id) ? 'out' : kept(s.id) ? 'kept' : 'out', goal: rising(s.id) && (fresh(s.id) || s.id === joined?.into) }))
      if (!joined) return { flights: [...up, ...down], row: then }
      return { flights: [...up, ...down], merging: !up.length && !down.length, row: before.map((s) => (joined.from.includes(s.id) ? { ...s, state: 'join' } : s)), after: then, into: joined.into }
    }
    setShown({ step: viewStep, landed: [], rushed: shown.rushed, ...plan() })
  }

  const { flights, after, into, rushed, merging } = shown
  // Nothing flies: the names go, the squares slide into one, and it has its new name before the film begins
  useLayoutEffect(() => {
    const box = root.current
    if (!merging || !after || !into || !box) return
    let off = false
    const go = async () => {
      await wait(250)
      if (off) return
      setShown((s) => ({ ...s, row: after, joining: joinTo(box, after, into) }))
      await wait(JOIN * 1000 + 600)
      if (off) return
      // What you made has lain still all the while. The film begins with the same picture
      const loaded = ready.current === now
      setShown((s) => ({ ...s, row: undefined, joining: undefined, merging: false, rushed: s.rushed && !loaded }))
      requestAnimationFrame(() => requestAnimationFrame(() => { if (loaded) letGo() }))
    }
    void go()
    return () => {
      off = true
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps -- `after` and `into` belong to the merging
  }, [merging, now])

  useLayoutEffect(() => {
    const at = stage.current
    const box = root.current
    if (!flights.length || !at || !box) return
    const picture = last.current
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
      const a = animate(el, to, { duration, delay, ease: GLIDE })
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
      if (picture) picture.style.visibility = 'hidden'

      // 1. What you made shows for a moment, unless the film has just done that. What was put together becomes one square
      if (ups.length && !rushed) await wait(500)
      if (off) return
      if (after && into) {
        setShown((s) => ({ ...s, row: after, joining: joinTo(box, after, into) }))
        await wait(JOIN * 1000 + 150)
        if (off) return
      }
      // Then it hops in, one after another, and its square fades to white on the way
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
        setShown((s) => ({ ...s, row: s.row?.map((q) => (q.id === f.id ? { ...q, state: 'ready' } : q)) }))
        const a = animate(node, keyframes, transition)
        running.push(a)
        await a
        if (off) return
        node.style.visibility = 'hidden'
        setShown((s) => ({ ...s, landed: [...s.landed, f.id], row: s.row?.map((q) => (q.id === f.id ? { ...q, state: 'kept' } : q)) }))
      }))
      if (off) return
      // A breath, so the two are never mixed up
      const taken = downs.filter((f) => f.shelved)
      if (ups.length && taken.length) await wait(600)
      if (off) return

      // 2. Take out what's needed. First its square says which: an ink line, which stays until the part is back
      if (taken.length) {
        setShown((s) => ({ ...s, row: (s.row ?? rowAt(steps, now, parts).map((q): Square => ({ ...q, state: 'kept' }))).map((q) => (taken.some((f) => f.id === q.id) ? { ...q, state: 'picked', goal: false } : q)) }))
        await wait(500)
        if (off) return
      }
      downs.forEach((f) => {
        const node = el(f)
        const tile = f.shelved && box.querySelector<HTMLElement>(`[data-part="${f.id}"]`)
        if (node && tile) put(node, fit(size(f), padded(within(tile, box))))
      })
      show(downs)
      setShown((s) => ({ ...s, row: undefined, joining: undefined }))
      // All of them lie in the film's first picture: straight to their places. If not, side by side first
      const several = downs.length > 1 && downs.some((f) => !startAt(steps, now, f.id))
      // Its name comes as it lands, in the middle under it, but never out of the picture
      const tag = (f: Flight) => box.querySelector<HTMLElement>(`[data-name="${f.id}"]`)
      taken.forEach((f, i) => {
        const label = tag(f)
        const node = el(f)
        if (!label || !node) return
        const [w, h] = [label.offsetWidth, label.offsetHeight]
        let next = 0
        const follow = () => {
          const r = within(node, box)
          label.style.transform = `translate(${r.x + (r.w - w) / 2}px, ${Math.min(r.y + r.h + 8, view.y + view.h - h)}px)`
          next = requestAnimationFrame(follow)
        }
        follow()
        running.push({ stop: () => cancelAnimationFrame(next) }, animate(label, { opacity: 1 }, { duration: 0.3, delay: i * 0.18 + 0.65 }))
      })
      // Out of its square with the hop it made into it, backwards; what already lies in the picture only moves over
      const out = async (f: Flight, node: HTMLElement, to: Rect) => {
        const tile = f.shelved && box.querySelector<HTMLElement>(`[data-part="${f.id}"]`)
        if (!tile) return fly(node, fit(size(f), to), 1.1)
        await wait(taken.indexOf(f) * 180)
        if (off) return
        const [, h] = size(f)
        const end = fit(size(f), to)
        const { keyframes, transition } = hopOut(fit(size(f), padded(within(tile, box))), end, { height: h * end.scale, middle: box.getBoundingClientRect().y + end.y + h / 2 })
        const a = animate(node, keyframes, transition)
        running.push(a)
        await a
      }
      const landing = downs.map(async (f, i) => {
        const node = el(f)
        const start = startAt(steps, now, f.id)
        if (node && (several || start)) await out(f, node, several || !start ? beside(i, downs.length) : place(start))
      })
      await Promise.all(landing)
      if (off) return
      // All of them lie there together before anything is done with them
      if (several) await wait(600)
      if (off) return
      const down = downs.map(async (f) => {
        const node = el(f)
        if (!node) return
        const start = startAt(steps, now, f.id)
        if (start) return several ? fly(node, fit(size(f), place(start)), 0.7, 0.2) : undefined
        const label = tag(f)
        if (label) running.push(animate(label, { opacity: 0 }, { duration: 0.2 }))
        // The film brings this one in itself: it's out of the way before the other settles
        const a = animate(node, { opacity: 0 }, { duration: 0.2 })
        running.push(a)
        await a
      })
      await Promise.all(down)
      if (off) return
      // It lies still, so you see what you have in front of you. Then its name goes, and the film begins
      if (taken.length) {
        if (!several) await wait(600)
        if (off) return
        const names = taken.map(tag).filter((node) => node !== null)
        if (names.length) running.push(animate(names, { opacity: 0 }, { duration: 0.25 }))
      }
      // The film is there under them, in the same place: the parts give way to it softly
      setShown((s) => ({ ...s, settled: true }))
      const last = downs.map((f) => el(f)).filter((node) => node !== null)
      if (last.length) {
        const a = animate(last, { opacity: 0 }, { duration: 0.25, delay: 0.1 })
        running.push(a)
        await a
      }
      if (!off) setShown((s) => ({ ...s, flights: [], settled: false, rushed: false }))
    }
    void go()
    return () => {
      off = true
      running.forEach((a) => a.stop())
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps -- `after` and `rushed` belong to the flights
  }, [flights, now, steps])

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
        <GuideFilm ref={player} key={step.id} films={films} measures={step.measures} rows={step.rows} then={getFilms(steps[now + 1]?.films)[0]} still={still} waiting={busy && !shown.settled} rushing={rushing} onRushed={() => { if (finishing) { onFinished?.(); return } hold(); setShown((s) => ({ ...s, rushed: true })) }} onReady={() => { ready.current = now; if (!busy) { letGo(); setShown((s) => (s.rushed && s.step === viewStep ? { ...s, rushed: false } : s)) } }} />
      </div>
      <canvas ref={last} aria-hidden width={FILM.w} height={FILM.h} className="film-last film-on-page" />
      {shown.flights.map((f) => {
        const [w, h] = partSize(steps[f.step], f.id)
        return (
          // eslint-disable-next-line @next/next/no-img-element -- moves by transform at its film's own size
          <img key={`${shown.step}-${f.to}-${f.id}`} data-flight={`${f.to}-${f.id}`} src={partSrc(steps[f.step], f.id, { dark })} alt="" width={w} height={h} className="part-flight film-on-page" />
        )
      })}
      {shown.flights.filter((f) => f.shelved).map((f) => (
        <span key={`${shown.step}-${f.id}`} data-name={f.id} aria-hidden className="part-name">
          <PhotoLabel>{partName(steps, parts, f.id, f.step)}</PhotoLabel>
        </span>
      ))}
    </div>
  )
}

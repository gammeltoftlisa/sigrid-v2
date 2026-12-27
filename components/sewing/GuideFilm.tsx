'use client'

import { useEffect, useImperativeHandle, useRef, useState, type CSSProperties, type Ref } from 'react'
import { IconPlayerPauseFilled, IconPlayerPlayFilled, IconPlayerSkipForwardFilled } from '@tabler/icons-react'
import { cn } from 'cn'

import { ChipGroup } from '@/components/patterns/chip-group'
import { Button } from '@/components/ui/button'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Slider } from '@/components/ui/slider'
import { useDark } from '@/hooks/use-dark'
import { SPEEDS, useFilmSpeed } from '@/hooks/use-film-speed'
import { useMediaQuery } from '@/hooks/use-media-query'
import { clock, FAST, fetchAhead, filmFast, filmSrc, filmStill, type Film } from '@/lib/films'
import type { FilmMeasure } from '@/lib/types'
import { FilmMeasures, type FilmMeasuresHandle } from './FilmMeasures'
import { FilmPeek, type FilmPeekHandle } from './FilmPeek'

/** Where a row's number stands on the line: where the row begins, but never on top of the one before, nor pushing the last ones out */
const rowPlace = (rows: number[], i: number, length: number): string => {
  const own = `${((rows[i] / length) * 100).toFixed(2)}%`
  return `min(${i ? `max(${own}, ${rowPlace(rows, i - 1, length)} + 1.5rem)` : own}, 100% - ${(rows.length - 1 - i) * 1.5}rem)`
}

export interface GuideFilmHandle {
  /** Plays the film from this moment, in seconds */
  from: (at: number) => void
}

/** Winding on to the end takes just as long whatever is left of the film, and then rests on what's finished. In seconds */
const RUSH = { takes: 1.5, rest: 0.5 }
/** How far it has come, 0–1: quickly up to speed, then slower and slower as what's finished comes into the picture */
const UP = 0.12
const HOLD = 0.45
const TOP = 1 / (UP / 2 + (HOLD - UP) + (1 - HOLD) / 2)
const wound = (u: number) => {
  if (u <= 0) return 0
  if (u >= 1) return 1
  if (u < UP) return (TOP * u * u) / UP / 2
  if (u < HOLD) return TOP * (UP / 2 + u - UP)
  return 1 - (TOP * (1 - u) ** 2) / (1 - HOLD) / 2
}

/**
 * How a step is done: its films, straight on the page beside the step card. They play one after another, then from
 * the start again. Under them the player: pause, a line to drag to any moment (the picture follows along), and how
 * far in you are of how long it is, and how fast it plays (kept for every film). Pointing at the line, or dragging it,
 * shows a small picture of that moment over it (FilmPeek). Pressing the picture pauses too. With more than one film each is a chip, to see
 * that one again; phones name the one that's on and skip to the next. With reduced motion nothing plays by itself.
 *
 * `waiting`: the parts are still on their way to the picture (GuideBench). The film is loaded but not shown or started.
 * `rushing`: on to the next step in the middle of the film. It plays on to its end, fast, where everything the step makes lies
 * finished, rests there for a moment and then says so (`onRushed`).
 * `measures`: what the film measures, shown over it just then (FilmMeasures). Not while winding on.
 * `rows`: when each of the step's rows begins. Their numbers stand over the line, and the one being shown is ink. A row's number
 * on the step card plays the film from there (`from` on the ref).
 * `then`: the next step's film. It's fetched last, once this step has all it needs.
 */
export function GuideFilm({ ref, films, measures, rows, still = false, waiting = false, rushing = false, then, onRushed, onReady }: { ref?: Ref<GuideFilmHandle>; films: Film[]; measures?: FilmMeasure[]; rows?: number[]; then?: Film; still?: boolean; waiting?: boolean; rushing?: boolean; onRushed?: () => void; onReady?: () => void }) {
  const video = useRef<HTMLVideoElement>(null)
  const fast = useRef<HTMLVideoElement>(null)
  const calm = useMediaQuery('(prefers-reduced-motion: reduce)')
  const dark = useDark()
  const [index, setIndex] = useState(0)
  const [on, setOn] = useState(false)
  // To the second, for the clock. The line itself moves with every picture, without the player being drawn again
  const [time, setTime] = useState(0)
  const line = useRef<HTMLDivElement>(null)
  const peek = useRef<FilmPeekHandle>(null)
  const measured = useRef<FilmMeasuresHandle>(null)
  const marks = useRef<HTMLDivElement>(null)
  const [speed, setSpeed] = useFilmSpeed()
  const second = useRef(0)
  const move = (to: number) => {
    const whole = video.current?.duration
    if (whole) line.current?.style.setProperty('--at', (Math.min(to, whole) / whole).toFixed(4))
    measured.current?.at(to)
    const numbers = [...(marks.current?.children ?? [])] as HTMLElement[]
    const row = numbers.findLastIndex((n) => to >= Number(n.dataset.at) - 0.05)
    numbers.forEach((n, i) => n.toggleAttribute('data-on', i === row))
    if (Math.floor(to) === second.current) return
    second.current = Math.floor(to)
    setTime(to)
  }
  const [length, setLength] = useState(0)
  // Paused by the person: the next film waits too
  const held = useRef(false)
  // While the line is dragged: whether to go on playing afterwards, and the last moment asked for
  const drag = useRef<{ playing: boolean } | null>(null)
  const wanted = useRef<number | null>(null)
  const film = films[index]
  const next = films[(index + 1) % films.length]
  const many = films.length > 1
  const rest = still || calm

  // Loads the film: a new one, or the other theme's, which goes on from the same moment
  const loaded = useRef('')
  useEffect(() => {
    const el = video.current
    if (!el || dark === undefined) return
    const at = loaded.current === film.id ? el.currentTime : 0
    loaded.current = film.id
    // The still is from the middle of the work, so it only stands in where nothing is about to play
    if (rest) el.poster = filmStill(film.id, dark)
    else el.removeAttribute('poster')
    el.src = filmSrc(film.id, dark)
    if (at) el.currentTime = at
  }, [film.id, dark, rest])

  // As fast as you like it. Before it plays, and a new film keeps it. Winding on sets its own
  useEffect(() => {
    const el = video.current
    if (!el) return
    el.defaultPlaybackRate = speed
    if (!rushing) el.playbackRate = speed
  }, [speed, rushing])

  // …and plays it, unless it's held, motion is reduced or the parts aren't there yet
  useEffect(() => {
    const el = video.current
    if (!el || dark === undefined || rest || waiting || rushing || held.current) return
    el.play().catch((e: DOMException) => {
      if (e.name === 'NotAllowedError') el.poster = filmStill(film.id, dark)
    })
  }, [film.id, dark, rest, waiting, rushing])

  // Winds on to the end by playing fast, so everything that's left is seen. No browser plays more than 16 times the
  // speed, so a guide's film has a fast version, which lies over it and takes over from the same moment
  const done = useRef(onRushed)
  useEffect(() => {
    done.current = onRushed
  })
  useEffect(() => {
    const el = video.current
    if (!rushing || !el) return
    // A hair before the end: the very end can be an empty picture
    const end = el.duration - 0.05
    if (!(end > 0)) {
      done.current?.()
      return
    }
    let frame = 0
    let rested: ReturnType<typeof setTimeout> | undefined
    let there = false
    const loops = el.loop
    el.loop = false
    el.pause()
    wanted.current = null
    const from = el.currentTime
    const left = Math.max(0, end - from)
    const over = (fast.current?.readyState ?? 0) >= 2 ? fast.current : null
    const speed = over ? FAST : 1
    const by = over ?? el

    const finish = () => {
      there = true
      by.pause()
      el.pause()
      if (Math.abs(el.currentTime - end) > 0.02) el.currentTime = end
      move(end)
      rested = setTimeout(() => done.current?.(), RUSH.rest * 1000)
    }
    let slow: ReturnType<typeof setTimeout> | undefined
    const run = () => {
      over?.removeEventListener('seeked', run)
      clearTimeout(slow)
      if (over) {
        Object.assign(over.style, { left: `${el.offsetLeft}px`, top: `${el.offsetTop}px`, width: `${el.offsetWidth}px`, height: `${el.offsetHeight}px`, visibility: 'visible' })
        // The film itself waits at its end, under it
        el.currentTime = end
      }
      const start = performance.now()
      const at = (now: number) => from + left * wound((now - start) / 1000 / RUSH.takes)
      by.play().catch(() => {})
      frame = requestAnimationFrame(function tick(now) {
        if (now - start >= RUSH.takes * 1000) {
          // What's finished lies still by now. A film that couldn't keep up, or didn't load, goes there at once
          if (over && Math.abs(over.currentTime * speed - end) > 0.3) over.currentTime = end / speed
          return finish()
        }
        // Aims at where it should be a moment from now, so it keeps to the time
        const ahead = (at(now + 100) / speed - by.currentTime) / 0.1
        by.playbackRate = Math.min(16, Math.max(0.0625, ahead))
        move(Math.min(end, by.currentTime * speed))
        frame = requestAnimationFrame(tick)
      })
    }
    // Already at its end: just the rest
    if (left < 0.3) finish()
    else if (over) {
      over.addEventListener('seeked', run)
      // Its first picture is there in a blink. If not, the step doesn't wait for it
      slow = setTimeout(run, 300)
      over.currentTime = from / speed
    } else run()
    return () => {
      over?.removeEventListener('seeked', run)
      over?.pause()
      if (over) over.style.visibility = 'hidden'
      cancelAnimationFrame(frame)
      clearTimeout(rested)
      clearTimeout(slow)
      by.playbackRate = by.defaultPlaybackRate
      el.loop = loops
      // Back to this step before it got there: its film starts over, as whenever you come to a step
      if (!there) el.currentTime = 0
    }
  }, [rushing])

  // The line moves with the film's own pictures: not four times a second, and no more often than there's something new
  useEffect(() => {
    const el = video.current
    if (!on || !el) return
    const pictures = 'requestVideoFrameCallback' in el
    let frame = 0
    const wait = () => {
      frame = pictures ? el.requestVideoFrameCallback(tick) : requestAnimationFrame(tick)
    }
    const tick = () => {
      if (!el.paused && !drag.current) move(el.currentTime)
      wait()
    }
    wait()
    return () => (pictures ? el.cancelVideoFrameCallback(frame) : cancelAnimationFrame(frame))
  }, [on])

  const toggle = () => {
    const el = video.current
    if (!el || rushing) return
    held.current = !el.paused
    if (el.paused) el.play().catch(() => {})
    else el.pause()
  }

  // One jump at a time: a new one waits until the picture of the last is there, so dragging never lags behind
  const seek = (to: number) => {
    const el = video.current
    if (!el || !length || rushing) return
    const at = Math.max(0, Math.min(to, length))
    move(at)
    // What the slider says it's at, exactly
    setTime(at)
    if (el.seeking) wanted.current = at
    else el.currentTime = at
  }
  // From a row on, and on from there, also when it was paused or motion is reduced: it was asked for
  const from = (at: number) => {
    held.current = false
    seek(at)
    if (!waiting && !rushing) video.current?.play().catch(() => {})
  }
  useImperativeHandle(ref, () => ({ from }))
  const seeked = () => {
    const at = wanted.current
    wanted.current = null
    if (at !== null && video.current) video.current.currentTime = at
  }
  const release = () => {
    const playing = drag.current?.playing
    drag.current = null
    if (!pointing.current) peek.current?.hide()
    if (playing) video.current?.play().catch(() => {})
  }

  // The mouse on the line, whether it's dragging or not. A finger has none, so its picture goes when it lets go
  const pointing = useRef(false)
  const point = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== 'mouse') return
    pointing.current = true
    // While dragging the line itself says where, also when the mouse has left it
    if (drag.current || rushing) return
    const { x, width } = e.currentTarget.getBoundingClientRect()
    // The handle's middle goes from half a handle in at each end
    peek.current?.show(Math.max(0, Math.min(1, (e.clientX - x - 10) / (width - 20))) * length)
  }
  const leave = () => {
    pointing.current = false
    if (!drag.current) peek.current?.hide()
  }
  useEffect(() => {
    if (rushing) peek.current?.hide()
  }, [rushing])

  const show = (id: string) => {
    held.current = false
    setIndex(films.findIndex((f) => f.id === id))
    const el = video.current
    if (id === film.id && el) {
      el.currentTime = 0
      el.play().catch(() => {})
    }
  }

  // One thing at a time, so a slow line gives the film itself first: then its fast version, and last the next step's film
  const [canPlay, setCanPlay] = useState('')
  const [canRush, setCanRush] = useState('')
  const quick = !rest && dark !== undefined && canPlay === film.id ? filmFast(film.id, dark) : undefined
  const ahead = !rest && then && dark !== undefined && canPlay === film.id && (!quick || canRush === film.id) ? filmSrc(then.id, dark) : undefined
  useEffect(() => (ahead ? fetchAhead(ahead) : undefined), [ahead])

  return (
    <div className="flex min-h-0 flex-1 flex-col gap-3">
      {/* Not a positioned box: the bench reads where the film lies from its own corner */}
      <div className="film-place min-h-0 flex-1">
        <video
          ref={video}
          aria-label={film.name}
          className={cn('film-on-page size-full min-h-0 object-contain', waiting && 'opacity-0')}
          muted
          playsInline
          preload={rest ? 'metadata' : 'auto'}
          loop={!many}
          onClick={toggle}
          onPlay={() => setOn(true)}
          onPause={() => setOn(false)}
          onLoadedMetadata={(e) => {
            setLength(e.currentTarget.duration)
            move(e.currentTarget.currentTime)
          }}
          onLoadedData={onReady}
          onCanPlayThrough={() => setCanPlay(film.id)}
          onSeeked={seeked}
          onEnded={() => {
            if (!drag.current && !rushing) setIndex((i) => (i + 1) % films.length)
          }}
        />
        {quick && <video ref={fast} src={quick} aria-hidden tabIndex={-1} muted playsInline preload="auto" className="film-last film-on-page" onCanPlayThrough={() => setCanRush(film.id)} />}
        {measures && <FilmMeasures ref={measured} measures={measures} hidden={rushing} />}
      </div>
      <div className="flex shrink-0 items-center gap-3">
        <Button variant="outline" size="icon" className="shrink-0" aria-label={`${on || rushing ? 'Pause' : 'Play'}: ${film.name}`} onClick={toggle}>
          {on || rushing ? <IconPlayerPauseFilled aria-hidden /> : <IconPlayerPlayFilled aria-hidden />}
        </Button>
        {/* The arrow keys move two seconds: the line's own steps are too fine to notice */}
        <div
          ref={line}
          className="film-line"
          onPointerMove={point}
          onPointerLeave={leave}
          onKeyDownCapture={(e) => {
            const by = { ArrowRight: 2, ArrowUp: 2, ArrowLeft: -2, ArrowDown: -2 }[e.key]
            if (!by) return
            e.preventDefault()
            e.stopPropagation()
            seek((video.current?.currentTime ?? 0) + by)
          }}
        >
          {rows && rows.length > 1 && length > 0 && (
            // The step's own numbers, where each begins. For the mouse and a finger: the step's rows have the same numbers as buttons
            <div ref={marks} aria-hidden className="film-rows">
              {rows.map((at, i) => (
                <span key={at} data-at={at} data-on={i === 0 || undefined} style={{ '--row': rowPlace(rows, i, length) } as CSSProperties} onClick={() => from(at)}>{i + 1}</span>
              ))}
            </div>
          )}
          <FilmPeek key={`${film.id}-${dark}`} ref={peek} src={filmFast(film.id, dark) ?? filmSrc(film.id, dark)} faster={filmFast(film.id, dark) ? FAST : 1} length={length} />
          <Slider
            live
            aria-label="Where in the film"
            valueText={(value) => `${clock(value)} of ${clock(length)}`}
            min={0}
            max={length || 1}
            step={0.05}
            value={[Math.min(time, length || 1)]}
            disabled={!length}
            onValueChange={(value) => {
              const el = video.current
              if (el && !drag.current) {
                drag.current = { playing: !el.paused }
                el.pause()
              }
              const at = Array.isArray(value) ? value[0] : (value as number)
              peek.current?.show(at)
              seek(at)
            }}
            onValueCommitted={release}
          />
        </div>
        <span className="shrink-0 text-xs text-muted-foreground tabular-nums">
          {clock(time)} / {clock(length)}
        </span>
        <Select value={speed} onValueChange={(to) => to && setSpeed(to)}>
          <SelectTrigger className="w-20 shrink-0" aria-label="Speed">
            <SelectValue>{(to: number) => `${to}×`}</SelectValue>
          </SelectTrigger>
          <SelectContent align="end" side="top">
            {SPEEDS.map((to) => (
              <SelectItem key={to} value={to}>
                {to === 1 ? 'Normal' : `${to}×`}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
      {many && (
        <div className="flex shrink-0 items-center justify-center gap-3">
          {/* Phones: only the film that's on, and the way to the next. From md all of them, side by side */}
          <p className="text-sm md:hidden">{film.name}</p>
          <Button variant="outline" size="icon" className="shrink-0 md:hidden" aria-label={`Next film: ${next.name}`} onClick={() => show(next.id)}>
            <IconPlayerSkipForwardFilled aria-hidden />
          </Button>
          <ChipGroup className="max-md:hidden" label="Films for this step" options={films.map((f) => ({ value: f.id, label: f.name }))} value={[film.id]} onValueChange={([id]) => show(id)} />
        </div>
      )}
    </div>
  )
}

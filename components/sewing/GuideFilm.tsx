'use client'

import { useEffect, useRef, useState } from 'react'
import { IconPlayerPauseFilled, IconPlayerPlayFilled, IconPlayerSkipForwardFilled } from '@tabler/icons-react'
import { cn } from 'cn'

import { ChipGroup } from '@/components/patterns/chip-group'
import { Button } from '@/components/ui/button'
import { Slider } from '@/components/ui/slider'
import { useDark } from '@/hooks/use-dark'
import { useMediaQuery } from '@/hooks/use-media-query'
import { filmSrc, filmStill, type Film } from '@/lib/films'

/**
 * Winding on to the end: the film plays all the way there, only faster. How many times the normal speed at least and at
 * most (browsers stop at 16), about how many seconds the fast part takes, and the rest on what's finished, in seconds
 */
const RUSH = { slowest: 3, fastest: 14, takes: 2.5, rest: 0.7 }

/** 0:08 */
const clock = (seconds: number) => `${Math.floor(seconds / 60)}:${String(Math.floor(seconds % 60)).padStart(2, '0')}`

/**
 * How a step is done: its films, straight on the page beside the step card. They play one after another, then from
 * the start again. Under them the player: pause, a line to drag to any moment (the picture follows along), and how
 * far in you are of how long it is. Pressing the picture pauses too. With more than one film each is a chip, to see
 * that one again; phones name the one that's on and skip to the next. With reduced motion nothing plays by itself.
 *
 * `waiting`: the parts are still on their way to the picture (GuideBench). The film is loaded but not shown or started.
 * `rushing`: on to the next step in the middle of the film. It plays on to its end, fast, where everything the step makes lies
 * finished, rests there for a moment and then says so (`onRushed`).
 */
export function GuideFilm({ films, still = false, waiting = false, rushing = false, onRushed, onReady }: { films: Film[]; still?: boolean; waiting?: boolean; rushing?: boolean; onRushed?: () => void; onReady?: () => void }) {
  const video = useRef<HTMLVideoElement>(null)
  const calm = useMediaQuery('(prefers-reduced-motion: reduce)')
  const dark = useDark()
  const [index, setIndex] = useState(0)
  const [on, setOn] = useState(false)
  const [time, setTime] = useState(0)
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

  // …and plays it, unless it's held, motion is reduced or the parts aren't there yet
  useEffect(() => {
    const el = video.current
    if (!el || dark === undefined || rest || waiting || rushing || held.current) return
    el.play().catch((e: DOMException) => {
      if (e.name === 'NotAllowedError') el.poster = filmStill(film.id, dark)
    })
  }, [film.id, dark, rest, waiting, rushing])

  // Winds on to the end by playing fast, so everything that's left is seen: softly up to speed, and down again as what's
  // finished comes into the picture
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
    const loops = el.loop
    el.loop = false
    wanted.current = null
    const top = Math.min(RUSH.fastest, Math.max(RUSH.slowest, (end - el.currentTime) / RUSH.takes))
    let there = false
    const finish = () => {
      there = true
      el.pause()
      setTime(el.currentTime)
      rested = setTimeout(() => done.current?.(), RUSH.rest * 1000)
    }
    const start = performance.now()
    let moved = { at: el.currentTime, when: start }
    if (el.currentTime < end) el.play().catch(() => {})
    frame = requestAnimationFrame(function tick(now) {
      const left = end - el.currentTime
      if (left <= 0 || el.ended) return finish()
      if (el.currentTime !== moved.at) moved = { at: el.currentTime, when: now }
      // A film that has stopped loading, or may not play, doesn't hold the step up
      if (now - moved.when > 1500) {
        el.currentTime = end
        return finish()
      }
      const up = 1 + (top - 1) * Math.min(1, Math.max(0, now - start) / 400)
      el.playbackRate = Math.min(up, 1 + left * 3)
      frame = requestAnimationFrame(tick)
    })
    return () => {
      cancelAnimationFrame(frame)
      clearTimeout(rested)
      el.playbackRate = 1
      el.loop = loops
      // Back to this step before it got there: its film starts over, as whenever you come to a step
      if (!there) el.currentTime = 0
    }
  }, [rushing])

  // The line moves with the picture, not four times a second
  useEffect(() => {
    if (!on) return
    let frame = requestAnimationFrame(function tick() {
      const el = video.current
      if (el && !drag.current) setTime(el.currentTime)
      frame = requestAnimationFrame(tick)
    })
    return () => cancelAnimationFrame(frame)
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
    setTime(at)
    if (el.seeking) wanted.current = at
    else el.currentTime = at
  }
  const seeked = () => {
    const at = wanted.current
    wanted.current = null
    if (at !== null && video.current) video.current.currentTime = at
  }
  const release = () => {
    const playing = drag.current?.playing
    drag.current = null
    if (playing) video.current?.play().catch(() => {})
  }

  const show = (id: string) => {
    held.current = false
    setIndex(films.findIndex((f) => f.id === id))
    const el = video.current
    if (id === film.id && el) {
      el.currentTime = 0
      el.play().catch(() => {})
    }
  }

  return (
    <div className="flex min-h-0 flex-1 flex-col gap-3">
      <video
        ref={video}
        aria-label={film.name}
        className={cn('film-on-page min-h-0 w-full flex-1 object-contain', waiting && 'opacity-0')}
        muted
        playsInline
        preload={rest ? 'metadata' : 'auto'}
        loop={!many}
        onClick={toggle}
        onPlay={() => setOn(true)}
        onPause={() => setOn(false)}
        onLoadedMetadata={(e) => {
          setLength(e.currentTarget.duration)
          setTime(e.currentTarget.currentTime)
        }}
        onLoadedData={onReady}
        onSeeked={seeked}
        onEnded={() => {
          if (!drag.current && !rushing) setIndex((i) => (i + 1) % films.length)
        }}
      />
      <div className="flex shrink-0 items-center gap-3">
        <Button variant="outline" size="icon" className="shrink-0" aria-label={`${on || rushing ? 'Pause' : 'Play'}: ${film.name}`} onClick={toggle}>
          {on || rushing ? <IconPlayerPauseFilled aria-hidden /> : <IconPlayerPlayFilled aria-hidden />}
        </Button>
        {/* The arrow keys move two seconds: the line's own steps are too fine to notice */}
        <div
          className="min-w-0 flex-1"
          onKeyDownCapture={(e) => {
            const by = { ArrowRight: 2, ArrowUp: 2, ArrowLeft: -2, ArrowDown: -2 }[e.key]
            if (!by) return
            e.preventDefault()
            e.stopPropagation()
            seek(time + by)
          }}
        >
          <Slider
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
              seek(Array.isArray(value) ? value[0] : (value as number))
            }}
            onValueCommitted={release}
          />
        </div>
        <span className="shrink-0 text-xs text-muted-foreground tabular-nums">
          {clock(time)} / {clock(length)}
        </span>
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

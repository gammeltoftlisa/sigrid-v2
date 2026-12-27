'use client'

import { useEffect, useRef, useState } from 'react'
import { IconPlayerPauseFilled, IconPlayerPlayFilled, IconPlayerSkipForwardFilled } from '@tabler/icons-react'
import { cn } from 'cn'

import { ChipGroup } from '@/components/patterns/chip-group'
import { Button } from '@/components/ui/button'
import { useDark } from '@/hooks/use-dark'
import { useMediaQuery } from '@/hooks/use-media-query'
import { filmSrc, filmStill, type Film } from '@/lib/films'

/**
 * How a step is done: its films from the library, straight on the page beside the step card. They play one after
 * another, then from the start again. Under them a button that pauses, and what is shown: with more than one film
 * each is a chip, to see that one again; phones name the one that's on and skip to the next. With reduced motion nothing plays by itself.
 */
export function GuideFilm({ films, still = false }: { films: Film[]; still?: boolean }) {
  const video = useRef<HTMLVideoElement>(null)
  const calm = useMediaQuery('(prefers-reduced-motion: reduce)')
  const dark = useDark()
  const [index, setIndex] = useState(0)
  const [on, setOn] = useState(false)
  // Paused by the person: the next film waits too
  const held = useRef(false)
  const film = films[index]
  const next = films[(index + 1) % films.length]
  const many = films.length > 1

  // Loads the film (a new one, or the other theme's) and goes on playing, unless it's held or motion is reduced
  useEffect(() => {
    const el = video.current
    if (!el || dark === undefined) return
    const wait = still || calm || held.current
    // The still is from the middle of the work, so it only stands in where nothing is about to play
    if (wait) el.poster = filmStill(film.id, dark)
    else el.removeAttribute('poster')
    el.src = filmSrc(film.id, dark)
    if (wait) return
    el.play().catch((e: DOMException) => {
      if (e.name === 'NotAllowedError') el.poster = filmStill(film.id, dark)
    })
  }, [film.id, dark, calm, still])

  const toggle = () => {
    const el = video.current
    if (!el) return
    held.current = !el.paused
    if (el.paused) el.play().catch(() => {})
    else el.pause()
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
    <div className="relative flex h-full min-h-0 flex-col gap-3">
      <video
        ref={video}
        aria-label={film.name}
        className="film-on-page min-h-0 w-full flex-1 object-contain"
        muted
        playsInline
        preload={calm || still ? 'none' : 'auto'}
        loop={!many}
        onPlay={() => setOn(true)}
        onPause={() => setOn(false)}
        onEnded={() => setIndex((i) => (i + 1) % films.length)}
      />
      {/* One film: the step's title already names it, so there's only the button, in the picture's corner on phones */}
      <div className={cn('flex shrink-0 items-center justify-center gap-3', !many && 'max-md:absolute max-md:right-0 max-md:bottom-0')}>
        <Button variant="outline" size="icon" className="shrink-0" aria-label={`${on ? 'Pause' : 'Play'}: ${film.name}`} onClick={toggle}>
          {on ? <IconPlayerPauseFilled aria-hidden /> : <IconPlayerPlayFilled aria-hidden />}
        </Button>
        {many && <p className="text-sm md:hidden">{film.name}</p>}
        {many && (
          <>
            {/* Phones: only the film that's on, and the way to the next. From md all of them, side by side */}
            <Button variant="outline" size="icon" className="shrink-0 md:hidden" aria-label={`Next film: ${next.name}`} onClick={() => show(next.id)}>
              <IconPlayerSkipForwardFilled aria-hidden />
            </Button>
            <ChipGroup className="max-md:hidden" label="Films for this step" options={films.map((f) => ({ value: f.id, label: f.name }))} value={[film.id]} onValueChange={([id]) => show(id)} />
          </>
        )}
      </div>
    </div>
  )
}

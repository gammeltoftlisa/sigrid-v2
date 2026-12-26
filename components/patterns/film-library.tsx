'use client'

import { useEffect, useRef, useState } from 'react'
import { IconPlayerPauseFilled, IconPlayerPlayFilled } from '@tabler/icons-react'

import { PageSection } from '@/components/patterns/page-section'
import { ProductGrid } from '@/components/patterns/product-grid'
import { Button } from '@/components/ui/button'
import { Card, CardTitle } from '@/components/ui/card'
import { useMediaQuery } from '@/hooks/use-media-query'
import { filmSrc, filmStill, type Film } from '@/lib/films'

/** A short wait, so a film the pointer only passes over never starts */
const HOVER_MS = 120

/** The one film that's playing: starting another stops it, so the page stays light however many there are */
let playing: HTMLVideoElement | null = null

/**
 * One film from the library: its still, name and text. It plays while the pointer is on it, or from its button (or
 * a tap on the picture), and only one film on the page plays at a time. Nothing loads until it's played, and out
 * of sight it lets go of what it loaded. With reduced motion only the button starts it.
 */
export function FilmTile({ film }: { film: Film }) {
  const video = useRef<HTMLVideoElement>(null)
  const wait = useRef<ReturnType<typeof setTimeout>>(undefined)
  const [on, setOn] = useState(false)
  const calm = useMediaQuery('(prefers-reduced-motion: reduce)')

  const play = () => {
    const el = video.current
    if (!el) return
    if (playing !== el) playing?.pause()
    playing = el
    // Refused, or paused again before it began: the still stays
    el.play().catch(() => {})
  }
  const toggle = () => {
    clearTimeout(wait.current)
    if (video.current?.paused) play()
    else video.current?.pause()
  }

  useEffect(() => {
    const el = video.current
    if (!el) return
    const eye = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) return
        el.pause()
        if (el.currentTime > 0) el.load()
      },
      { rootMargin: '100px' },
    )
    const hidden = () => document.hidden && el.pause()
    eye.observe(el)
    document.addEventListener('visibilitychange', hidden)
    return () => {
      clearTimeout(wait.current)
      eye.disconnect()
      document.removeEventListener('visibilitychange', hidden)
      el.pause()
      if (playing === el) playing = null
    }
  }, [])

  return (
    <Card
      data-variant="product"
      className="relative gap-3 pt-0"
      onPointerEnter={(e) => {
        if (e.pointerType === 'mouse' && !calm) wait.current = setTimeout(play, HOVER_MS)
      }}
      onPointerLeave={(e) => {
        if (e.pointerType !== 'mouse') return
        clearTimeout(wait.current)
        video.current?.pause()
      }}
    >
      <video
        ref={video}
        src={filmSrc(film.id)}
        poster={filmStill(film.id)}
        aria-label={film.name}
        className="product-image aspect-cover w-full object-cover"
        preload="none"
        muted
        loop
        playsInline
        onClick={toggle}
        onPlay={() => setOn(true)}
        onPause={() => setOn(false)}
      />
      {/* The button floats, so on a phone's narrow tile the text runs on under it at full width */}
      <div className="product-info flex-1">
        <Button variant="outline" size="icon" className="float-right ml-3" aria-label={`${on ? 'Pause' : 'Play'}: ${film.name}`} onClick={toggle}>
          {on ? <IconPlayerPauseFilled aria-hidden /> : <IconPlayerPlayFilled aria-hidden />}
        </Button>
        <CardTitle>{film.name}</CardTitle>
        <p className="mt-1 text-xs text-muted-foreground">{film.text}</p>
      </div>
    </Card>
  )
}

/** Films in their groups, one group under the other, in the order you sew */
export function FilmLibrary({ groups }: { groups: { name: string; films: Film[] }[] }) {
  return (
    <div className="flex flex-col gap-(--section-gap)">
      {groups.map((group) => (
        <PageSection key={group.name} title={group.name}>
          <ProductGrid aria-label={group.name}>
            <div className="tiles">
              {group.films.map((film) => (
                <FilmTile key={film.id} film={film} />
              ))}
            </div>
          </ProductGrid>
        </PageSection>
      ))}
    </div>
  )
}

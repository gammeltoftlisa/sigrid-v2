'use client'

import { useImperativeHandle, useRef, useState, type Ref } from 'react'

import { clock } from '@/lib/films'

export interface FilmPeekHandle {
  /** Shows this moment of the film, in seconds */
  show: (at: number) => void
  hide: () => void
}

/**
 * A small picture over the film's line, of the moment the pointer is at, with its time. It's a film of its own, fetched
 * the first time it's needed. `faster`: how much faster than the real film `src` is; the fast version finds a moment at once.
 */
export function FilmPeek({ ref, src, faster, length }: { ref: Ref<FilmPeekHandle>; src: string; faster: number; length: number }) {
  const box = useRef<HTMLDivElement>(null)
  const video = useRef<HTMLVideoElement>(null)
  const [used, setUsed] = useState(false)
  const [time, setTime] = useState(0)
  const wanted = useRef(0)

  // One jump at a time: the next waits until the picture of the last is there
  const go = () => {
    const el = video.current
    // A hair before the end: the very end can be an empty picture
    const at = Math.min(wanted.current, length - 0.1) / faster
    if (el && el.readyState >= 1 && !el.seeking && Math.abs(el.currentTime - at) > 0.01) el.currentTime = at
  }

  useImperativeHandle(ref, () => ({
    show: (at) => {
      if (!length) return
      wanted.current = at
      setUsed(true)
      setTime(Math.floor(at))
      box.current?.style.setProperty('--peek', (at / length).toFixed(4))
      box.current?.setAttribute('data-on', '')
      go()
    },
    hide: () => box.current?.removeAttribute('data-on'),
  }))

  return (
    <div ref={box} aria-hidden className="film-peek">
      {used && <video ref={video} src={src} muted playsInline preload="auto" tabIndex={-1} onLoadedData={go} onSeeked={go} />}
      <span className="text-xs tabular-nums">{clock(time)}</span>
    </div>
  )
}

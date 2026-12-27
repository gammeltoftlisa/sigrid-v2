'use client'

import { useImperativeHandle, useRef, type CSSProperties, type Ref } from 'react'

import type { FilmMeasure } from '@/lib/types'

export interface FilmMeasuresHandle {
  /** The film is at this moment, in seconds: shows what's being measured just then */
  at: (time: number) => void
}

/**
 * The measurements over a guide's film: a thin line along the side being measured with its number beside it, only while
 * it's measured. They lie over the film and never in it, since the film is drawn in one size and the numbers are yours.
 * Hidden from screen readers: the step's text says the same.
 */
export function FilmMeasures({ ref, measures, hidden }: { ref: Ref<FilmMeasuresHandle>; measures: FilmMeasure[]; hidden?: boolean }) {
  const box = useRef<HTMLDivElement>(null)

  useImperativeHandle(ref, () => ({
    at: (time) =>
      measures.forEach(({ at: [from, to] }, i) => box.current?.children[i]?.toggleAttribute('data-on', time >= from && time < to)),
  }), [measures])

  return (
    <div className="film-measures" data-hidden={hidden || undefined} aria-hidden>
      <div ref={box}>
        {measures.map(({ text, from: [x, y], to: [x2, y2], at, label }) => (
          <span
            key={`${at[0]}-${x}-${y}`}
            className="film-measure text-xs font-medium tabular-nums"
            data-way={x === x2 ? 'up' : 'across'}
            data-label={label}
            style={{ '--x': x / 1280, '--y': y / 960, '--w': (x2 - x) / 1280, '--h': (y2 - y) / 960 } as CSSProperties}
          >
            <span>{text}</span>
          </span>
        ))}
      </div>
    </div>
  )
}

'use client'

import { useEffect, useId, useRef, useState } from 'react'

import { Button } from '@/components/ui/button'

/**
 * Reading text that opens on request: two lines, with "Read more" as the last words of the second
 * (`.read-more-clamp` in globals.css). `preview` is the same text as one run (it's what's clamped);
 * `children` is the full text, shown once opened with "Show less" under it. The button only
 * appears when the preview is actually cut off.
 */
export function ReadMore({ preview, children, label = 'About it' }: { preview: string; children: React.ReactNode; label?: string }) {
  const [open, setOpen] = useState(false)
  const [cut, setCut] = useState(false)
  const ref = useRef<HTMLParagraphElement>(null)
  const id = useId()

  useEffect(() => {
    const el = ref.current
    if (!el || open) return
    const check = () => setCut(el.scrollHeight > el.clientHeight + 1)
    const ro = new ResizeObserver(check)
    ro.observe(el)
    return () => ro.disconnect()
  }, [open, preview])

  const toggle = (
    <Button variant="link" size="sm" className="read-more-toggle h-auto px-0" aria-expanded={open} aria-controls={id} onClick={() => setOpen(!open)}>
      {open ? 'Show less' : 'Read more'}
    </Button>
  )

  return (
    <section aria-label={label} className="flex max-w-prose flex-col items-start gap-1">
      {open ? (
        <>
          <div id={id} className="flex flex-col gap-3 text-base text-muted-foreground">{children}</div>
          {toggle}
        </>
      ) : (
        <div id={id} className="flex w-full text-base text-muted-foreground">
          <p ref={ref} className="read-more-clamp">
            {cut && toggle}
            {preview}
          </p>
        </div>
      )}
    </section>
  )
}

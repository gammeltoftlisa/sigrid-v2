'use client'

import { useEffect } from 'react'

const POPUPS = '[data-slot="dialog-content"], [data-slot="alert-dialog-content"], [data-slot="sheet-content"], [data-slot="drawer-content"], .step-card'
const AREAS = ':is(.overflow-y-auto, .overflow-auto)'
// Less than this past the edge isn't something to scroll to: a pixel or two of rounding never fades anything
const ROOM = 4

/**
 * Marks every scroll area in a pop-up, or in the guide's step card, that really scrolls (`data-scrolls`), so the edge fades in globals.css only
 * ever show where there's more to scroll to, never on one that fits. Mounted once, in the root layout.
 */
export function ScrollFades() {
  useEffect(() => {
    const sizes = new ResizeObserver((entries) => entries.forEach((e) => mark(e.target as HTMLElement)))
    const watched = new WeakSet<Element>()
    const mark = (el: HTMLElement) => el.toggleAttribute('data-scrolls', el.scrollHeight - el.clientHeight > ROOM)
    const scan = () => {
      document.querySelectorAll<HTMLElement>(`:is(${POPUPS}) ${AREAS}`).forEach((el) => {
        mark(el)
        if (watched.has(el)) return
        watched.add(el)
        sizes.observe(el)
        // What's inside can grow without the area itself changing size
        Array.from(el.children).forEach((c) => sizes.observe(c))
      })
    }
    const changes = new MutationObserver(scan)
    changes.observe(document.body, { childList: true, subtree: true })
    scan()
    return () => {
      changes.disconnect()
      sizes.disconnect()
    }
  }, [])
  return null
}

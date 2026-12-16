'use client'

import { useEffect, useRef, useState } from 'react'
import { cn } from 'cn'
import { IconChevronLeft, IconChevronRight } from '@tabler/icons-react'

import { Button } from '@/components/ui/button'

const EDGE = 2

/** Whether a child is cut by the row's left or right edge: only then does that side fade out */
function cutEdges(el: HTMLElement) {
  // Measured on screen, so it doesn't matter what the row's children are positioned against
  const pad = parseFloat(getComputedStyle(el).paddingLeft) || 0
  const box = el.getBoundingClientRect()
  const left = box.left + pad
  const right = box.right - pad
  let cutLeft = false
  let cutRight = false
  for (const child of Array.from(el.children)) {
    const { left: a, right: b } = child.getBoundingClientRect()
    if (a < left - EDGE && b > left + EDGE) cutLeft = true
    if (a < right - EDGE && b > right + EDGE) cutRight = true
  }
  return { cutLeft, cutRight }
}

/**
 * Categories on one line. When they don't fit you can swipe or scroll sideways,
 * or press the arrows floating over the ends; touch screens just swipe. The category you're in is brought into view.
 * With `products` it holds cards instead, sized by the cards-per-row rule, and fades them out at an edge the same way.
 */
export function CategoryRow({ label, products, children }: { label: string; products?: boolean; children: React.ReactNode }) {
  const row = useRef<HTMLElement>(null)
  const [more, setMore] = useState({ left: false, right: false, cutLeft: false, cutRight: false })

  useEffect(() => {
    const el = row.current
    if (!el) return
    const measure = () =>
      setMore({ left: el.scrollLeft > EDGE, right: el.scrollLeft + el.clientWidth < el.scrollWidth - EDGE, ...cutEdges(el) })
    const current = el.querySelector<HTMLElement>('[aria-current="page"]')
    // Only this row moves: scrollIntoView would also move the area around it
    if (current && (current.offsetLeft < el.scrollLeft || current.offsetLeft + current.offsetWidth > el.scrollLeft + el.clientWidth)) {
      el.scrollLeft = current.offsetLeft - 48
    }
    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(el)
    el.addEventListener('scroll', measure, { passive: true })
    return () => {
      observer.disconnect()
      el.removeEventListener('scroll', measure)
    }
  }, [children])

  const go = (direction: 1 | -1) => {
    const el = row.current
    if (!el) return
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    // Products move a whole row of cards, so the row settles with nothing cut; bubbles move most of the width
    const pad = parseFloat(getComputedStyle(el).paddingLeft) || 0
    const gap = parseFloat(getComputedStyle(el).columnGap) || 0
    const step = products ? el.clientWidth - 2 * pad + gap : el.clientWidth * 0.7
    el.scrollBy({ left: direction * step, behavior: still ? 'auto' : 'smooth' })
  }

  // A side fades out only while something is cut by it (data-cut-*, global CSS): a card that fits is never faded.
  // The arrows show wherever there's more (data-more-*)
  const where = label.toLowerCase()
  return (
    <div className="relative">
      <div ref={row as React.RefObject<HTMLDivElement>} role={products ? 'group' : 'navigation'} aria-label={label} className={products ? 'tiles-row' : 'category-row'} data-more-left={more.left || undefined} data-more-right={more.right || undefined} data-cut-left={more.cutLeft || undefined} data-cut-right={more.cutRight || undefined}>
        {children}
      </div>
      {more.left && (
        <div className={cn('absolute inset-y-0 left-0 z-10 flex items-center pointer-coarse:hidden', products && 'pl-2')}>
          <Button variant="outline" size="icon-lg" aria-label={`Scroll ${where} left`} className="category-arrow rounded-full" onClick={() => go(-1)}>
            <IconChevronLeft />
          </Button>
        </div>
      )}
      {more.right && (
        <div className={cn('absolute inset-y-0 right-0 z-10 flex items-center pointer-coarse:hidden', products && 'pr-2')}>
          <Button variant="outline" size="icon-lg" aria-label={`Scroll ${where} right`} className="category-arrow rounded-full" onClick={() => go(1)}>
            <IconChevronRight />
          </Button>
        </div>
      )}
    </div>
  )
}

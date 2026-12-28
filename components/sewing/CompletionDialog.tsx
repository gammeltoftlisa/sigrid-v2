'use client'

import { useState } from 'react'
import Link from 'next/link'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { IconX } from '@tabler/icons-react'
import { cn } from 'cn'

import { GarmentImage } from '@/components/garment/GarmentImage'
import { canReview, MakeRecord } from '@/components/patterns/make-record'
import { ease } from '@/components/patterns/reveal'
import { PostReviewButton } from '@/components/patterns/reviews'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogDescription, DialogTitle } from '@/components/ui/dialog'
import { useMake } from '@/lib/makes'
import type { Garment } from '@/lib/types'

// The data ramp from the design tokens, so the confetti is snippets of Sigrid's own cloth
const CONFETTI_COLORS = ['bg-data-1', 'bg-data-2', 'bg-data-3', 'bg-data-4']

type ConfettiPiece = { x: number; rotate: number; spin: number; duration: number; delay: number }

const makeConfetti = (): ConfettiPiece[] =>
  Array.from({ length: 16 }, () => ({
    x: 5 + Math.random() * 90,
    rotate: Math.random() * 360,
    spin: Math.random() * 720,
    duration: 2 + Math.random() * 1.5,
    delay: Math.random() * 1,
  }))

/**
 * Shown over the guide when the last step is marked done. Built like a product card: what you made at the top, 8px in
 * from the white card's edges, its name under it, then your review of the pattern for its maker, and your own photos.
 *
 *   [        photo        ×]
 *   You made this.
 *   Toiletry Bag
 *
 *   Review the pattern
 *   (o) studio.mia
 *   ★★★★☆
 *   Your review  [          ]
 *   Shown on the pattern's page as Lisa G.
 *
 *   Your photos, only you see them  [ ] [ ] [ ]
 *   ─────────────────────────
 *   [Post review] [Find a new pattern]
 */
export default function CompletionDialog({ garment, open, onClose }: { garment: Garment; open: boolean; onClose: () => void }) {
  return (
    <Dialog open={open} onOpenChange={(o) => !o && onClose()}>
      <DialogContent showCloseButton={false} className="done-card flex flex-col gap-0">
        <Finished garment={garment} onClose={onClose} />
      </DialogContent>
    </Dialog>
  )
}

function Finished({ garment, onClose }: { garment: Garment; onClose: () => void }) {
  // Your own photo takes the pattern's place as soon as you've added it
  const photos = useMake(garment.id)?.photos ?? []
  const [shown, setShown] = useState(0)
  const yours = photos[shown] ?? photos[0]
  const still = useReducedMotion()
  // Made when it opens, so it's fresh each time
  const [confetti] = useState(makeConfetti)

  return (
    <>
      <Button variant="outline" size="icon" aria-label="Close" className="absolute top-4 right-4 z-10" onClick={onClose}>
        <IconX />
      </Button>

      <div className="min-h-0 flex-1 overflow-y-auto">
        <div className="relative aspect-cover w-full overflow-hidden rounded-(--card-radius)">
          <AnimatePresence initial={false}>
            <motion.div
              key={yours ? `${photos.indexOf(yours)}-${yours.length}` : 'pattern'}
              className="absolute inset-0"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.3, ease }}
            >
              <GarmentImage name={yours ? `Your ${garment.name}` : garment.name} photoSrc={yours ?? garment.photo} sizes="368px" className="size-full" />
            </motion.div>
          </AnimatePresence>
          {!still && (
            <div aria-hidden className="pointer-events-none absolute inset-0">
              {confetti.map((c, i) => (
                <motion.div
                  key={i}
                  initial={{ left: `${c.x}%`, y: -20, rotate: c.rotate, opacity: 1 }}
                  animate={{ y: 300, rotate: c.spin, opacity: [1, 1, 0] }}
                  transition={{ duration: c.duration, delay: c.delay, ease: 'easeIn' }}
                  className={cn('absolute top-0 size-2.5 rounded-xs', CONFETTI_COLORS[i % CONFETTI_COLORS.length])}
                />
              ))}
            </div>
          )}
        </div>

        <div className="flex flex-col gap-6 px-2 py-4">
          <div className="flex flex-col gap-1">
            <DialogTitle className="title-xl">
              You <em className="display-italic">made</em> this.
            </DialogTitle>
            <DialogDescription>{garment.name}</DialogDescription>
          </div>
          <MakeRecord garment={garment} onShow={setShown} postInFoot />
        </div>
      </div>

      <footer className="divider-top flex shrink-0 flex-col gap-2 px-2 pt-4 pb-2 sm:flex-row">
        {canReview(garment.id) && <PostReviewButton garmentId={garment.id} size="lg" />}
        <Button size="lg" variant={canReview(garment.id) ? 'outline' : 'default'} nativeButton={false} render={<Link href="/explore" />}>
          Find a new pattern
        </Button>
      </footer>
    </>
  )
}

'use client'

import { useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { IconX } from '@tabler/icons-react'
import { cn } from 'cn'

import { GarmentImage } from '@/components/garment/GarmentImage'
import { canReview, MakeRecord } from '@/components/patterns/make-record'
import { ease } from '@/components/patterns/reveal'
import { PatternBy, PostReviewButton } from '@/components/patterns/reviews'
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
 * Shown over the guide when the last step is marked done: what you made and whose pattern it is, the photo, then your
 * review of the pattern with your own photos.
 *
 *   You made Toiletry Bag               ×
 *   (o) Pattern by Tilda, Windy Days
 *   [            photo             ]
 *   Review the pattern
 *   ★★★★☆
 *   Your review  [                 ]
 *   Your photos, only you see them
 *   [          Add photos          ]
 *   ─────────────────────────────────
 *   [Post review] [Skip]
 *
 * Both buttons go on to Home.
 */
export default function CompletionDialog({ garment, open, onClose }: { garment: Garment; open: boolean; onClose: () => void }) {
  return (
    <Dialog open={open} onOpenChange={(o) => !o && onClose()}>
      <DialogContent showCloseButton={false} className="done-card flex flex-col gap-0 sm:max-w-2xl">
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
  const router = useRouter()
  const reviewing = canReview(garment.id)
  // Made when it opens, so it's fresh each time
  const [confetti] = useState(makeConfetti)

  return (
    <>
      <Button variant="outline" size="icon" aria-label="Close" className="absolute top-4 right-4 z-10 md:top-6 md:right-6" onClick={onClose}>
        <IconX />
      </Button>

      <div className="-mx-1 flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto px-1 pb-4">
        <div className="flex flex-col gap-2 pr-12">
          <DialogTitle>
            You <em className="display-italic">made</em> {garment.name}
          </DialogTitle>
          {reviewing && (
            <DialogDescription render={<div />}>
              <PatternBy garment={garment} />
            </DialogDescription>
          )}
        </div>

        <div className="relative aspect-cover w-full shrink-0 overflow-hidden rounded-(--card-radius) sm:aspect-wide">
          <AnimatePresence initial={false}>
            <motion.div
              key={yours ? `${photos.indexOf(yours)}-${yours.length}` : 'pattern'}
              className="absolute inset-0"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.3, ease }}
            >
              <GarmentImage name={yours ? `Your ${garment.name}` : garment.name} photoSrc={yours ?? garment.photo} sizes="(min-width: 640px) 624px, 100vw" className="size-full" />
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

        <MakeRecord garment={garment} onShow={setShown} postInFoot />
      </div>

      <footer className="divider-top flex shrink-0 flex-col gap-2 pt-4 sm:flex-row">
        {reviewing && <PostReviewButton garmentId={garment.id} size="lg" onPosted={() => router.push('/home')} />}
        <Button size="lg" variant={reviewing ? 'outline' : 'default'} nativeButton={false} render={<Link href="/home" />}>
          {reviewing ? 'Skip' : 'Go home'}
        </Button>
      </footer>
    </>
  )
}

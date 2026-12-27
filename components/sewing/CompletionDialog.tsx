'use client'

import { useEffect, useState } from 'react'
import { motion, AnimatePresence } from 'motion/react'
import { IconX } from '@tabler/icons-react'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { MakeRecord } from '@/components/patterns/make-record'
import { GarmentImage } from '@/components/garment/GarmentImage'
import { useMake } from '@/lib/makes'
import { cn } from '@/lib/utils'
import type { Garment } from '@/lib/types'

// Fabric colourways, so the moment feels like Sigrid rather than a party popper
// The data ramp from the design tokens, so confetti stays in the palette
const CONFETTI_COLORS = ['bg-data-1', 'bg-data-2', 'bg-data-3', 'bg-data-4', 'bg-glass']

type ConfettiPiece = { x: number; rotate: number; spin: number; duration: number; delay: number }

const makeConfetti = (): ConfettiPiece[] =>
  Array.from({ length: 16 }, () => ({
    x: 5 + Math.random() * 90,
    rotate: Math.random() * 360,
    spin: Math.random() * 720,
    duration: 2 + Math.random() * 1.5,
    delay: Math.random() * 1,
  }))

interface Props {
  garment: Garment
  open: boolean
  onClose: () => void
}

/** Shown over the guide when the last step is marked done. */
export default function CompletionDialog({ garment, open, onClose }: Props) {
  // Your own photo takes the pattern's place as soon as you've added it
  const yours = useMake(garment.id)?.photo
  const [confetti, setConfetti] = useState<ConfettiPiece[]>([])

  // Fresh confetti each time it opens (created in the browser, so no hydration mismatch)
  const [wasOpen, setWasOpen] = useState(false)
  if (open !== wasOpen) {
    setWasOpen(open)
    if (open) setConfetti(makeConfetti())
  }

  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose() }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open, onClose])

  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-50 flex items-end md:items-center justify-center">
          <motion.div
            className="guide-overlay absolute inset-0"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={onClose}
          />

          <motion.div
            role="dialog"
            aria-modal="true"
            aria-labelledby="done-title"
            className="done-dialog relative w-full md:max-w-md flex flex-col rounded-t-pane-lg md:rounded-pane-lg overflow-hidden"
            initial={{ y: '100%' }}
            animate={{ y: 0 }}
            exit={{ y: '100%' }}
            transition={{ type: 'spring', stiffness: 320, damping: 32 }}
          >
            <div className="absolute top-4 right-4 z-10">
              <Button variant="outline" size="icon" aria-label="Close" onClick={onClose}>
                <IconX />
              </Button>
            </div>

            <div className="flex-1 overflow-y-auto">
              {/* Finished garment + confetti */}
              <div className="done-hero relative h-56 flex items-center justify-center overflow-hidden">
                <motion.div
                  initial={{ scale: 0.6, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ type: 'spring', stiffness: 240, damping: 16, delay: 0.15 }}
                  className="size-40"
                >
                  <GarmentImage name={garment.name} photoSrc={yours ?? garment.photo} sizes="160px" className="size-full rounded-(--radius)" />
                </motion.div>
                <div className="absolute inset-0 pointer-events-none">
                  {confetti.map((c, i) => (
                    <motion.div
                      key={i}
                      initial={{ left: `${c.x}%`, y: -20, rotate: c.rotate, opacity: 1 }}
                      animate={{ y: 260, rotate: c.spin, opacity: [1, 1, 0] }}
                      transition={{ duration: c.duration, delay: c.delay, ease: 'easeIn' }}
                      className={cn('absolute top-0 size-2.5 rounded-xs', CONFETTI_COLORS[i % CONFETTI_COLORS.length])}
                    />
                  ))}
                </div>
              </div>

              <div className="px-4 pt-5 pb-4">
                <h2 id="done-title" className="title-xl mb-3">You <em className="display-italic">made</em> this.</h2>
                <p className="text-base text-muted-foreground mb-6">{garment.name} is finished, and you sewed every seam.</p>

                <MakeRecord garmentId={garment.id} name={garment.name} photo={false} />
              </div>
            </div>

            <div className="shrink-0 px-4 pt-3 pb-4 flex flex-col gap-2">
              <Button size="lg" className="w-full" nativeButton={false} render={<Link href="/explore" />}>
                Start your next project
              </Button>
              <Button size="lg" variant="outline" className="w-full" nativeButton={false} render={<Link href="/profile" />}>
                See it with your patterns
              </Button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  )
}

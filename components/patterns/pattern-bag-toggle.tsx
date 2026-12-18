'use client'

import { IconCheck, IconPlus } from '@tabler/icons-react'
import { toast } from 'sonner'

import { useBagSheet } from '@/components/patterns/bag'
import { flyToBag } from '@/components/shop/wizard-fly'
import { Button } from '@/components/ui/button'
import { addPatternToBag, removePatternFromBag, usePatternBag } from '@/lib/pattern-bag'

/** The round + on a pattern's tile, as on the shop's: adds it to the bag, a check once it's there */
export function PatternBagToggle({ garmentId, name }: { garmentId: string; name: string }) {
  const inBag = usePatternBag().includes(garmentId)
  const { setOpen } = useBagSheet()
  const toggle = (e: React.MouseEvent<HTMLElement>) => {
    if (inBag) return removePatternFromBag(garmentId)
    addPatternToBag(garmentId)
    // The tile's photo flies to the bag
    flyToBag(e.currentTarget.closest('[data-slot="card"]')?.querySelector('.product-image'))
    toast('Added to your bag.', { action: { label: 'View your bag', onClick: () => setOpen(true) } })
  }
  return (
    <Button
      variant="outline"
      size="icon"
      aria-pressed={inBag}
      aria-label={inBag ? `Remove ${name} from your bag` : `Add ${name} to your bag`}
      onClick={toggle}
      className="relative z-10 ml-auto shrink-0"
    >
      {inBag ? <IconCheck aria-hidden /> : <IconPlus aria-hidden />}
    </Button>
  )
}

'use client'

import { useState } from 'react'

import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Drawer, DrawerContent, DrawerDescription, DrawerFooter, DrawerHeader, DrawerTitle } from '@/components/ui/drawer'
import { SizePicker } from '@/components/patterns/size-picker'
import { StatusMessage } from '@/components/patterns/status-message'
import { useMediaQuery } from '@/hooks/use-media-query'
import { standardSizes } from '@/lib/data'
import { isWorn, sizeLabel } from '@/lib/sizes'
import type { Garment, StandardSize, UserMeasurements } from '@/lib/types'

type SizeField = keyof UserMeasurements

const fieldLabels: Record<SizeField, string> = {
  bust: 'Bust', waist: 'Waist', hips: 'Hips', height: 'Height', inseam: 'Inseam',
}

interface Props {
  garment: Garment
  open: boolean
  onClose: () => void
  /** Size selected when the sheet opens (current project size, or the profile size) */
  initialSize: StandardSize | null
  onConfirm: (size: StandardSize) => void
  /**
   * Set when a project is already under way: picking a different size then
   * shows a warning that progress will be reset.
   */
  progress?: { size: StandardSize; done: number; total: number }
}

/** Choose (or change) the size a project is sewn in. Bottom drawer on phones, dialog from md up. */
export default function SizeSheet({ garment, open, onClose, initialSize, onConfirm, progress }: Props) {
  const isDesktop = useMediaQuery('(min-width: 768px)')
  const worn = isWorn(garment)
  // Your profile's size is a body size: it only ever starts chosen for clothes, never for a bag
  const start = (s: StandardSize | null) => (s && garment.sizes.includes(s) && (worn || progress) ? s : null)
  const [size, setSize] = useState<StandardSize | null>(start(initialSize))

  // Re-sync each time the sheet opens
  const [wasOpen, setWasOpen] = useState(open)
  if (open !== wasOpen) {
    setWasOpen(open)
    if (open) setSize(start(initialSize))
  }

  const isChange = !!progress
  const changed = isChange && size !== null && size !== progress.size
  const willReset = changed && progress.done > 0

  const chartFields: SizeField[] = garment.category === 'Bottoms' ? ['waist', 'hips', 'inseam'] : ['bust', 'waist', 'hips']

  const title = isChange ? 'Change size' : worn ? 'Choose your size' : 'Choose a size'
  // Only what helps you choose: what changing it later means
  const description = isChange
    ? `You’re sewing it in ${sizeLabel(progress.size, garment)}.`
    : 'You can change it later, but the steps then start again.'

  const confirmLabel = !size
    ? 'Start sewing'
    : !isChange
      ? `Start sewing in ${sizeLabel(size, garment)}`
      : !changed
        ? `Keep ${sizeLabel(size, garment)}`
        : willReset
          ? `Restart in ${sizeLabel(size, garment)}`
          : `Change to ${sizeLabel(size, garment)}`

  const confirm = () => {
    if (!size) return
    if (isChange && !changed) onClose()
    else onConfirm(size)
  }

  const body = (
    <div className="flex flex-col gap-4">
      <SizePicker sizes={garment.sizes} value={size} onValueChange={setSize} current={progress?.size} details={worn ? undefined : garment.sizeDetails} />

      {/* Clothes: the body measurements of the size chosen, so you can check it against your own. A bag's finished
          size is already on each choice */}
      {worn && size && (
        <dl className="grid grid-cols-3 gap-2">
          {chartFields.map((f) => (
            <div key={f} className="flex flex-col gap-1 rounded-(--control-radius) bg-card px-3 py-2 text-center">
              <dt className="text-xs text-muted-foreground">{fieldLabels[f]}</dt>
              <dd className="text-sm font-medium whitespace-nowrap tabular-nums">{standardSizes[size][f]} cm</dd>
            </div>
          ))}
        </dl>
      )}
      {/* The size that starts chosen comes from your profile: said, never chosen silently */}
      {worn && !isChange && size && size === initialSize && <p className="text-sm text-muted-foreground">{size} is the size on your profile.</p>}

      {willReset && (
        <StatusMessage status="warning" title="This starts the steps again">
          You’ve done {progress.done} of {progress.total} steps in {sizeLabel(progress.size, garment)}. A new size means new pattern
          pieces, so you’ll begin again from the first step.
        </StatusMessage>
      )}
    </div>
  )

  const confirmButton = (
    <Button size="lg" className="w-full" variant={willReset ? 'destructive' : 'default'} disabled={!size} onClick={confirm}>
      {confirmLabel}
    </Button>
  )

  if (isDesktop) {
    return (
      <Dialog open={open} onOpenChange={(o) => !o && onClose()}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>{title}</DialogTitle>
            <DialogDescription>{description}</DialogDescription>
          </DialogHeader>
          {body}
          <DialogFooter>{confirmButton}</DialogFooter>
        </DialogContent>
      </Dialog>
    )
  }

  return (
    <Drawer open={open} onOpenChange={(o) => !o && onClose()} showSwipeHandle>
      <DrawerContent>
        <DrawerHeader>
          <DrawerTitle>{title}</DrawerTitle>
          <DrawerDescription>{description}</DrawerDescription>
        </DrawerHeader>
        <div className="container-body overflow-y-auto">{body}</div>
        <DrawerFooter className="pt-4 pb-safe">{confirmButton}</DrawerFooter>
      </DrawerContent>
    </Drawer>
  )
}

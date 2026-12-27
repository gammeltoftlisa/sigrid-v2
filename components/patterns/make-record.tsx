'use client'

import { useRef, useState } from 'react'
import { IconCamera, IconStar, IconStarFilled } from '@tabler/icons-react'
import { toast } from 'sonner'

import { GarmentImage } from '@/components/garment/GarmentImage'
import { Button } from '@/components/ui/button'
import { Spinner } from '@/components/ui/spinner'
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group'
import { saveMake, shrinkPhoto, useMake } from '@/lib/makes'

const STARS = [1, 2, 3, 4, 5]

/** One to five stars. Pressing the one you chose takes it back. */
export function StarRating({ value, onChange }: { value: number | null; onChange: (value: number | null) => void }) {
  return (
    <ToggleGroup aria-label="How it went" value={value ? [String(value)] : []} onValueChange={(next) => onChange(next.length ? Number(next[0]) : null)}>
      {STARS.map((star) => (
        <ToggleGroupItem key={star} value={String(star)} aria-label={`${star} ${star === 1 ? 'star' : 'stars'}`}>
          {star <= (value ?? 0) ? <IconStarFilled className="size-6" /> : <IconStar className="size-6" stroke={1.5} />}
        </ToggleGroupItem>
      ))}
    </ToggleGroup>
  )
}

/**
 * Your own record of a finished project: how it went, and your photo. Saved as you press. The same when the last step
 * is done and on the pattern's page afterwards. `photo={false}` where the photo already shows large beside it.
 */
export function MakeRecord({ garmentId, name, photo: showPhoto = true }: { garmentId: string; name: string; photo?: boolean }) {
  const make = useMake(garmentId)
  const input = useRef<HTMLInputElement>(null)
  const [busy, setBusy] = useState(false)

  const take = async (file: File) => {
    setBusy(true)
    try {
      // No message: the photo showing is the answer
      saveMake(garmentId, { photo: await shrinkPhoto(file) })
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'This photo couldn’t be opened. Try a JPG or PNG.', {
        action: { label: 'Choose another', onClick: () => input.current?.click() },
      })
    } finally {
      setBusy(false)
    }
  }
  const remove = () => {
    const photo = make?.photo
    if (!photo || !saveMake(garmentId, { photo: null })) return
    toast('Your photo is removed.', { action: { label: 'Undo', onClick: () => void saveMake(garmentId, { photo }) } })
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col gap-2">
        <h3 className="text-xs text-muted-foreground">How did it go?</h3>
        <StarRating value={make?.rating ?? null} onChange={(rating) => void saveMake(garmentId, { rating })} />
      </div>
      <div className="flex items-center gap-3">
        {showPhoto && make?.photo && (
          <GarmentImage name={`Your ${name}`} photoSrc={make.photo} sizes="80px" className="size-20 shrink-0 rounded-(--image-radius)" />
        )}
        <div className="flex flex-wrap gap-2">
          <Button variant="outline" disabled={busy} onClick={() => input.current?.click()}>
            {busy ? <Spinner data-icon="inline-start" /> : <IconCamera data-icon="inline-start" />}
            {make?.photo ? 'Change photo' : 'Add a photo'}
          </Button>
          {make?.photo && <Button variant="ghost" disabled={busy} onClick={remove}>Remove</Button>}
        </div>
        <input
          ref={input}
          type="file"
          accept="image/*,.heic,.heif"
          className="sr-only"
          tabIndex={-1}
          aria-hidden
          onChange={(e) => {
            const file = e.target.files?.[0]
            // So the same photo can be chosen again
            e.target.value = ''
            if (file) void take(file)
          }}
        />
      </div>
    </div>
  )
}

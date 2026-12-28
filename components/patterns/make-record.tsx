'use client'

import { useEffect, useId, useRef, useState } from 'react'
import { IconCamera, IconPhoto, IconPhotoStar, IconPlus, IconTrash } from '@tabler/icons-react'
import { toast } from 'sonner'

import { GarmentImage } from '@/components/garment/GarmentImage'
import { LabelWithTip } from '@/components/patterns/info-tip'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu'
import { Label } from '@/components/ui/label'
import { Rating } from '@/components/ui/rating'
import { Spinner } from '@/components/ui/spinner'
import { Textarea } from '@/components/ui/textarea'
import { MAX_COMMENT, MAX_PHOTOS } from '@/lib/make-types'
import { loadMake, saveMake, shrinkPhoto, useMake } from '@/lib/makes'

const labelClass = 'text-xs font-normal text-muted-foreground'

/**
 * Your own record of a finished project: how it went, a comment on it (the two are one thought, so they stand
 * together) and your photos. Saved as you go. The same when the
 * last step is done and on the pattern's page afterwards. `onShow` says which photo you added or pressed, where one
 * shows large beside it.
 */
export function MakeRecord({ garmentId, name, onShow }: { garmentId: string; name: string; onShow?: (index: number) => void }) {
  const make = useMake(garmentId)
  return (
    <div className="flex flex-col gap-4">
      <Rating aria-label="How it went" value={make?.rating ?? null} onValueChange={(rating) => void saveMake(garmentId, { rating })} />
      <CommentField garmentId={garmentId} saved={make?.comment ?? ''} />
      <PhotoSlots garmentId={garmentId} name={name} photos={make?.photos ?? []} onShow={onShow} />
    </div>
  )
}

/** Room for three photos, always in view. An empty square adds; pressing a photo says what you can do with it. */
function PhotoSlots({
  garmentId,
  name,
  photos,
  onShow,
}: {
  garmentId: string
  name: string
  photos: string[]
  onShow?: (index: number) => void
}) {
  const input = useRef<HTMLInputElement>(null)
  // The photo being swapped for another; null when adding
  const swapping = useRef<number | null>(null)
  const [busy, setBusy] = useState(false)

  const choose = (index: number | null) => {
    swapping.current = index
    if (input.current) input.current.multiple = index === null
    input.current?.click()
  }

  const take = async (files: File[]) => {
    const swap = swapping.current
    const room = swap === null ? MAX_PHOTOS - photos.length : 1
    setBusy(true)
    try {
      const added: string[] = []
      for (const file of files.slice(0, room)) added.push(await shrinkPhoto(file))
      // What's there now: it may have changed while the photos were made smaller
      const now = loadMake(garmentId)?.photos ?? []
      const next = swap === null ? [...now, ...added].slice(0, MAX_PHOTOS) : now.map((p, i) => (i === swap ? added[0] : p))
      // No message: the photos showing are the answer
      if (saveMake(garmentId, { photos: next })) onShow?.(swap ?? next.length - 1)
      if (files.length > room) toast(`There’s room for ${MAX_PHOTOS} photos, so the rest weren’t added.`)
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'This photo couldn’t be opened. Try a JPG or PNG.', {
        action: { label: 'Choose another', onClick: () => choose(swap) },
      })
    } finally {
      setBusy(false)
    }
  }

  const remove = (index: number) => {
    if (!saveMake(garmentId, { photos: photos.filter((_, i) => i !== index) })) return
    onShow?.(0)
    toast('Your photo is removed.', { action: { label: 'Undo', onClick: () => void saveMake(garmentId, { photos }) } })
  }
  const makeFirst = (index: number) => {
    if (saveMake(garmentId, { photos: [photos[index], ...photos.filter((_, i) => i !== index)] })) onShow?.(0)
  }

  const slot = 'relative flex size-16 shrink-0 items-center justify-center overflow-hidden rounded-(--image-radius)'
  return (
    <div role="group" aria-label="Your photos" className="flex flex-col gap-2">
      <span className={labelClass}>Your photos</span>
      <div className="flex gap-2">
        {Array.from({ length: MAX_PHOTOS }, (_, i) =>
          photos[i] ? (
            <DropdownMenu key={i}>
              <DropdownMenuTrigger className={slot} aria-label={`Photo ${i + 1}`} onClick={() => onShow?.(i)}>
                <GarmentImage name={`Your ${name}`} photoSrc={photos[i]} sizes="64px" className="size-full" />
              </DropdownMenuTrigger>
              <DropdownMenuContent align="start" className="w-auto">
                <DropdownMenuItem disabled={i === 0} onClick={() => makeFirst(i)}>
                  <IconPhotoStar aria-hidden />
                  Show first
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => choose(i)}>
                  <IconPhoto aria-hidden />
                  Choose another
                </DropdownMenuItem>
                <DropdownMenuItem variant="destructive" onClick={() => remove(i)}>
                  <IconTrash aria-hidden />
                  Remove
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          ) : (
            <button
              key={i}
              type="button"
              data-control
              aria-label="Add a photo"
              disabled={busy}
              onClick={() => choose(null)}
              className={`${slot} bg-(--soft-fill) text-muted-foreground`}
            >
              {busy && i === photos.length ? (
                <Spinner />
              ) : i === 0 ? (
                <IconCamera aria-hidden className="size-5" stroke={1.5} />
              ) : (
                <IconPlus aria-hidden className="size-4" stroke={1.5} />
              )}
            </button>
          ),
        )}
      </div>
      <input
        ref={input}
        type="file"
        accept="image/*,.heic,.heif"
        className="sr-only"
        tabIndex={-1}
        aria-hidden
        onChange={(e) => {
          const files = [...(e.target.files ?? [])]
          // So the same photo can be chosen again
          e.target.value = ''
          if (files.length) void take(files)
        }}
      />
    </div>
  )
}

/** Saves when you pause, leave the field or close what it's in, and says so */
function CommentField({ garmentId, saved }: { garmentId: string; saved: string }) {
  const id = useId()
  // What's typed and not saved yet; null shows what's saved
  const [draft, setDraft] = useState<string | null>(null)
  const [justSaved, setJustSaved] = useState(false)

  const waiting = useRef<string | null>(null)
  const save = () => {
    const text = waiting.current
    if (text === null) return
    waiting.current = null
    const comment = text.trim() || null
    if (comment === (loadMake(garmentId)?.comment ?? null)) return
    setJustSaved(saveMake(garmentId, { comment }))
  }
  const saveNow = useRef(save)
  useEffect(() => {
    saveNow.current = save
  })
  useEffect(() => {
    if (draft === null) return
    const timer = setTimeout(() => saveNow.current(), 700)
    return () => clearTimeout(timer)
  }, [draft])
  useEffect(() => () => saveNow.current(), [])

  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-center justify-between gap-2">
        <LabelWithTip tip="What you want to remember for next time. Only you can see it.">
          <Label htmlFor={id} className={labelClass}>Your comment</Label>
        </LabelWithTip>
        <span aria-live="polite" className="text-xs text-muted-foreground">{justSaved && 'Saved'}</span>
      </div>
      <Textarea
        id={id}
        value={draft ?? saved}
        maxLength={MAX_COMMENT}
        placeholder="The zip was easier than I thought."
        onChange={(e) => {
          waiting.current = e.target.value
          setDraft(e.target.value)
          setJustSaved(false)
        }}
        onBlur={() => {
          save()
          setDraft(null)
        }}
      />
    </div>
  )
}

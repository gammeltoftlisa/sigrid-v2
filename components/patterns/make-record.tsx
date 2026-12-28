'use client'

import { useEffect, useId, useRef, useState } from 'react'
import { useUser } from '@clerk/nextjs'
import { IconDots, IconPhoto, IconPhotoPlus, IconPhotoStar, IconTrash } from '@tabler/icons-react'
import { toast } from 'sonner'

import { GarmentImage } from '@/components/garment/GarmentImage'
import { LabelWithTip } from '@/components/patterns/info-tip'
import { PostReviewButton } from '@/components/patterns/reviews'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu'
import { Label } from '@/components/ui/label'
import { Rating } from '@/components/ui/rating'
import { Spinner } from '@/components/ui/spinner'
import { Textarea } from '@/components/ui/textarea'
import { isCatalogGarment } from '@/lib/data'
import { MAX_COMMENT, MAX_PHOTOS } from '@/lib/make-types'
import { loadMake, saveMake, shrinkPhoto, useMake } from '@/lib/makes'
import { reviewName } from '@/lib/review-types'
import { useReviews } from '@/lib/reviews'
import type { Garment } from '@/lib/types'

const labelClass = 'text-xs font-normal text-muted-foreground'

/**
 * What you say about a finished project: your review of the pattern, for its maker and everyone who looks at the
 * pattern, and your photos, which only you see (their label says so). The same when the last step is done and on
 * the pattern's page afterwards. What you write is kept as a draft as you go; it's only shown to others once you press
 * Post review (`PostReviewButton`: at the end of the review here, or in the foot of the dialog with `postInFoot`).
 * `onShow` says which photo you added or pressed, where one shows large beside it.
 */
export function MakeRecord({ garment, onShow, postInFoot = false }: { garment: Garment; onShow?: (index: number) => void; postInFoot?: boolean }) {
  const { id, name } = garment
  const make = useMake(id)
  const photos = <PhotoSlots garmentId={id} name={name} photos={make?.photos ?? []} onShow={onShow} />
  return (
    <>
      {canReview(id) ? (
        <ReviewFields garment={garment} postInFoot={postInFoot}>
          {photos}
        </ReviewFields>
      ) : (
        photos
      )}
    </>
  )
}

/** A pattern from the studio lives in this browser alone, so there's nobody to review it for */
export const canReview = isCatalogGarment

function ReviewFields({ garment, postInFoot, children }: { garment: Garment; postInFoot: boolean; children: React.ReactNode }) {
  const { id } = garment
  const make = useMake(id)
  const mine = useReviews(id).page?.mine
  // Posted from another device, before this one had the draft: change it from what it says
  useEffect(() => {
    const draft = loadMake(id)
    if (mine && !draft?.rating && !draft?.comment) saveMake(id, { rating: mine.rating, comment: mine.comment })
  }, [id, mine])

  return (
    <section aria-label="Review the pattern" className="flex flex-col gap-4">
      <h3 className="title-sm">Review the pattern</h3>
      <Rating aria-label="Your stars, needed to post" value={make?.rating ?? null} onValueChange={(rating) => void saveMake(id, { rating })} />
      <CommentField garmentId={id} saved={make?.comment ?? ''} />
      {children}
      {mine?.hidden && <p className="text-xs text-muted-foreground">Sigrid has taken this review down, so only you can see it.</p>}
      {!postInFoot && <PostReviewButton garmentId={id} variant="outline" className="w-fit" />}
    </section>
  )
}

/**
 * One plain place to add photos: press it or drop them there. Once there are some they stand as small pictures, with a
 * smaller Add beside them until there are three. Pressing a photo says what you can do with it.
 */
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
  const [dragging, setDragging] = useState(false)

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

  const adding = busy ? <Spinner /> : null
  return (
    <div
      role="group"
      aria-label="Your photos"
      className="flex flex-col gap-2"
      onDragOver={(e) => {
        if (!e.dataTransfer.types.includes('Files')) return
        e.preventDefault()
        setDragging(true)
      }}
      onDragLeave={(e) => !e.currentTarget.contains(e.relatedTarget as Node | null) && setDragging(false)}
      onDrop={(e) => {
        e.preventDefault()
        setDragging(false)
        swapping.current = null
        const files = [...e.dataTransfer.files]
        if (files.length && !busy) void take(files)
      }}
    >
      <LabelWithTip tip="The first photo stands for the project on Home.">
        <span className={labelClass}>Your photos, only you see them</span>
      </LabelWithTip>
      {photos.length === 0 ? (
        <button type="button" data-control data-dragging={dragging || undefined} disabled={busy} onClick={() => choose(null)} className="photo-add min-h-24 w-full gap-1 p-4">
          {adding ?? <IconPhotoPlus aria-hidden className="size-5" stroke={1.5} />}
          <span className="text-sm font-medium">Add photos</span>
          <span className="text-xs text-muted-foreground">Up to {MAX_PHOTOS}</span>
        </button>
      ) : (
        <div className="flex gap-2">
          {photos.map((photo, i) => (
            <DropdownMenu key={i}>
              <DropdownMenuTrigger
                className="relative size-20 shrink-0 overflow-hidden rounded-(--image-radius)"
                aria-label={`Photo ${i + 1}: change or remove`}
                onClick={() => onShow?.(i)}
              >
                <GarmentImage name={`Your ${name}`} photoSrc={photo} sizes="80px" className="size-full" />
                <span aria-hidden className="absolute top-1 right-1 flex size-6 items-center justify-center rounded-full bg-control text-foreground">
                  <IconDots className="size-4" />
                </span>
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
          ))}
          {photos.length < MAX_PHOTOS && (
            <button type="button" data-control data-dragging={dragging || undefined} disabled={busy} onClick={() => choose(null)} className="photo-add size-20 shrink-0 gap-1">
              {adding ?? <IconPhotoPlus aria-hidden className="size-5" stroke={1.5} />}
              <span className="text-xs">Add</span>
            </button>
          )}
        </div>
      )}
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

/** Keeps the draft when you pause, leave the field or close what it's in */
function CommentField({ garmentId, saved }: { garmentId: string; saved: string }) {
  const id = useId()
  // What's typed and not saved yet; null shows what's saved
  const [draft, setDraft] = useState<string | null>(null)

  const waiting = useRef<string | null>(null)
  const save = () => {
    const text = waiting.current
    if (text === null) return
    waiting.current = null
    const comment = text.trim() || null
    if (comment === (loadMake(garmentId)?.comment ?? null)) return
    saveMake(garmentId, { comment })
  }
  const saveNow = useRef(save)
  useEffect(() => {
    saveNow.current = save
  })
  useEffect(() => {
    if (draft === null) return
    const timer = setTimeout(() => saveNow.current(), 300)
    return () => clearTimeout(timer)
  }, [draft])
  useEffect(() => () => saveNow.current(), [])

  const { user } = useUser()

  return (
    <div className="flex flex-col gap-2">
      <LabelWithTip tip={`What went well, and what’s good to know before starting. Once posted, everyone can read it on the pattern’s page, as ${reviewName(user?.firstName, user?.lastName)}.`}>
        <Label htmlFor={id} className={labelClass}>Your review</Label>
      </LabelWithTip>
      <Textarea
        id={id}
        value={draft ?? saved}
        maxLength={MAX_COMMENT}
        placeholder="The zip was easier than I thought."
        onChange={(e) => {
          waiting.current = e.target.value
          setDraft(e.target.value)
        }}
        onBlur={() => {
          save()
          setDraft(null)
        }}
      />
    </div>
  )
}

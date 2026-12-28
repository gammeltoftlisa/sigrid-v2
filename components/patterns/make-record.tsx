'use client'

import { useEffect, useId, useRef, useState } from 'react'
import { useUser } from '@clerk/nextjs'
import { IconCamera, IconPhoto, IconPhotoStar, IconPlus, IconTrash } from '@tabler/icons-react'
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
import { clearStars, useReviews } from '@/lib/reviews'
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
    <div className="@container">
      {canReview(id) ? (
        <ReviewFields garment={garment} postInFoot={postInFoot}>
          {photos}
        </ReviewFields>
      ) : (
        photos
      )}
    </div>
  )
}

/** A pattern from the studio lives in this browser alone, so there's nobody to review it for */
export const canReview = isCatalogGarment

function ReviewFields({ garment, postInFoot, children }: { garment: Garment; postInFoot: boolean; children: React.ReactNode }) {
  const { id } = garment
  const make = useMake(id)
  const { page, needsStars } = useReviews(id)
  const mine = page?.mine
  // Posted from another device, before this one had the draft: change it from what it says
  useEffect(() => {
    const draft = loadMake(id)
    if (mine && !draft?.rating && !draft?.comment) saveMake(id, { rating: mine.rating, comment: mine.comment })
  }, [id, mine])
  const problem = useId()

  return (
    <section aria-label="Review the pattern" className="flex flex-col gap-3">
      <h3 className="title-sm">Review the pattern</h3>
      <div className="flex flex-col gap-1">
        <Rating
          aria-label="Your stars"
          aria-describedby={needsStars ? problem : undefined}
          value={make?.rating ?? null}
          onValueChange={(rating) => {
            clearStars(id)
            void saveMake(id, { rating })
          }}
        />
        {needsStars && <p id={problem} role="alert" className="text-xs text-destructive">Choose your stars, then post.</p>}
      </div>
      {/* Beside each other where there's room */}
      <div className="flex flex-col gap-4 @xl:flex-row">
        <CommentField garmentId={id} saved={make?.comment ?? ''} />
        {children}
      </div>
      {mine?.hidden && <p className="text-xs text-muted-foreground">Sigrid has taken this review down, so only you can see it.</p>}
      {!postInFoot && <PostReviewButton garmentId={id} variant="outline" className="w-fit" />}
    </section>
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
      <LabelWithTip tip="Up to three. The first stands for the project on Home.">
        <span className={labelClass}>Your photos, only you see them</span>
      </LabelWithTip>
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
    <div className="flex flex-1 flex-col gap-2">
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

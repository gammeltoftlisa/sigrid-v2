import { z } from 'zod'

/** The longest a saved photo may be, as text. `shrinkPhoto` stays well under it. */
export const MAX_PHOTO = 700_000

/** How many photos one finished project has room for: they're kept in the browser too, which holds only a few MB */
export const MAX_PHOTOS = 3
export const MAX_COMMENT = 500

export const garmentIdSchema = z.string().regex(/^[a-zA-Z0-9_-]{1,80}$/)

/** What someone says about a finished project: how it went, their own photos of it (the first stands for it) and a comment */
const make = z.strictObject({
  garmentId: garmentIdSchema,
  rating: z.number().int().min(1).max(5).nullable(),
  // Only ever a JPEG we made ourselves: never a link, and nothing that can run
  photos: z.array(z.string().max(MAX_PHOTO).regex(/^data:image\/jpeg;base64,[A-Za-z0-9+/]+={0,2}$/)).max(MAX_PHOTOS),
  comment: z.string().max(MAX_COMMENT).nullable(),
  updatedAt: z.iso.datetime(),
})

/** One saved before there were several photos and a comment has a single `photo` */
export const makeSchema = z.preprocess((value) => {
  if (typeof value !== 'object' || value === null || !('photo' in value) || 'photos' in value) return value
  const { photo, ...rest } = value
  return { comment: null, ...rest, photos: photo === null ? [] : [photo] }
}, make)

export type Make = z.infer<typeof makeSchema>
/** Which ones an account has and how new they are, without the photos */
export type MakeStamp = Pick<Make, 'garmentId' | 'updatedAt'>

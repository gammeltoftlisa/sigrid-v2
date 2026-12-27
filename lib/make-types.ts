import { z } from 'zod'

/** The longest a saved photo may be, as text. `shrinkPhoto` stays well under it. */
export const MAX_PHOTO = 700_000

export const garmentIdSchema = z.string().regex(/^[a-zA-Z0-9_-]{1,80}$/)

/** What someone says about a finished project: how it went, and their own photo of it */
export const makeSchema = z.strictObject({
  garmentId: garmentIdSchema,
  rating: z.number().int().min(1).max(5).nullable(),
  // Only ever a JPEG we made ourselves: never a link, and nothing that can run
  photo: z.string().max(MAX_PHOTO).regex(/^data:image\/jpeg;base64,[A-Za-z0-9+/]+={0,2}$/).nullable(),
  updatedAt: z.iso.datetime(),
})

export type Make = z.infer<typeof makeSchema>
/** Which ones an account has and how new they are, without the photos */
export type MakeStamp = Pick<Make, 'garmentId' | 'updatedAt'>

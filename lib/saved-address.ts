'use client'

import { useUser } from '@clerk/nextjs'
import { useCallback } from 'react'
import { z } from 'zod'

/** Where parcels go, saved on your account from You, so checkout starts filled in. Optional: nothing needs it. */
export type SavedAddress = { name: string; line1: string; postcode: string; city: string; country: string }

const schema = z.strictObject({
  name: z.string().max(120),
  line1: z.string().max(200),
  postcode: z.string().max(20),
  city: z.string().max(80),
  country: z.string().length(2),
})

export function useSavedAddress() {
  const { user, isLoaded } = useUser()
  const parsed = schema.safeParse(user?.unsafeMetadata.deliveryAddress)
  const address = parsed.success ? parsed.data : null
  /** Saves it, or with null takes it off the account */
  const save = useCallback(
    async (next: SavedAddress | null) => {
      if (!user) throw new Error('Not signed in')
      await user.update({ unsafeMetadata: { ...user.unsafeMetadata, deliveryAddress: next } })
    },
    [user],
  )
  return { address, loaded: isLoaded, save }
}

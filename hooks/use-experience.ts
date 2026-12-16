'use client'

import { useState } from 'react'
import { useUser } from '@clerk/nextjs'

import type { Difficulty } from '@/lib/types'

export const experienceLevels: { value: Difficulty; detail: string }[] = [
  { value: 'Beginner', detail: 'New to sewing, or coming back to it' },
  { value: 'Intermediate', detail: 'Comfortable with a machine and a few patterns' },
  { value: 'Advanced', detail: 'Ready for tailoring and tricky fabrics' },
]

const isLevel = (v: unknown): v is Difficulty => v === 'Beginner' || v === 'Intermediate' || v === 'Advanced'

/**
 * How much sewing someone has done, kept on the Clerk account like the account type. Home suggests patterns at this
 * level first; it never hides or locks anything. null until they've said.
 */
export function useExperience() {
  const { isLoaded, user } = useUser()
  const [choice, setChoice] = useState<Difficulty | null>(null)
  const saved = user?.unsafeMetadata.experience
  const level = choice ?? (isLevel(saved) ? saved : null)

  /** Shows the new level straight away, and goes back if saving fails, then throws */
  const setLevel = async (next: Difficulty) => {
    if (!user) return
    setChoice(next)
    try {
      await user.update({ unsafeMetadata: { ...user.unsafeMetadata, experience: next } })
    } catch (e) {
      setChoice(null)
      throw e
    }
  }

  return { level, setLevel, ready: isLoaded && !!user }
}

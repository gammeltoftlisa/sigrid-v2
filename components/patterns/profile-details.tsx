'use client'

import { useState } from 'react'
import { useClerk, useUser } from '@clerk/nextjs'
import { toast } from 'sonner'

import { Button } from '@/components/ui/button'
import { Field, FieldDescription, FieldLabel } from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import { Skeleton } from '@/components/ui/skeleton'
import { CategoryTabs } from '@/components/patterns/category-tabs'
import { ChipGroup } from '@/components/patterns/chip-group'
import { FormPanel } from '@/components/patterns/form-panel'
import { SizePicker } from '@/components/patterns/size-picker'
import { accountTypes, useAccountType, type AccountType } from '@/hooks/use-account-type'
import { experienceLevels, useExperience } from '@/hooks/use-experience'
import { useMounted } from '@/hooks/use-mounted'
import { allSizes, loadSavedSize, saveSize } from '@/lib/sizes'
import type { Difficulty, StandardSize } from '@/lib/types'

/**
 * Your details on You: your name, and your email. The name saves with the container's Save; the email changes
 * through Clerk, because a new address has to be confirmed with a code first.
 */
export function YourDetails() {
  const { isLoaded, user } = useUser()
  const { openUserProfile } = useClerk()
  const [first, setFirst] = useState<string | null>(null)
  const [last, setLast] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)

  if (!isLoaded || !user) {
    return (
      <FormPanel title="Your details" dirty={false} onSave={() => {}}>
        <Skeleton className="h-10" />
        <Skeleton className="h-10" />
      </FormPanel>
    )
  }

  const firstName = first ?? user.firstName ?? ''
  const lastName = last ?? user.lastName ?? ''
  const dirty = firstName.trim() !== (user.firstName ?? '') || lastName.trim() !== (user.lastName ?? '')

  const save = async () => {
    setSaving(true)
    try {
      await user.update({ firstName: firstName.trim(), lastName: lastName.trim() })
      setFirst(null)
      setLast(null)
      toast.success('Saved.')
    } catch {
      toast.error('Couldn’t save, so your name is unchanged. This is usually a connection problem.', { action: { label: 'Try again', onClick: () => void save() } })
    } finally {
      setSaving(false)
    }
  }

  return (
    <FormPanel title="Your details" description="How you’re named on Sigrid and where your receipts go." dirty={dirty} saving={saving} onSave={save}>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field>
          <FieldLabel htmlFor="first-name">First name</FieldLabel>
          <Input id="first-name" autoComplete="given-name" value={firstName} onChange={(e) => setFirst(e.target.value)} />
        </Field>
        <Field>
          <FieldLabel htmlFor="last-name">Last name</FieldLabel>
          <Input id="last-name" autoComplete="family-name" value={lastName} onChange={(e) => setLast(e.target.value)} />
        </Field>
      </div>
      <Field>
        <FieldLabel htmlFor="email">Email</FieldLabel>
        <div className="flex gap-2">
          <Input id="email" type="email" value={user.primaryEmailAddress?.emailAddress ?? ''} readOnly className="min-w-0 flex-1" />
          <Button type="button" variant="outline" onClick={() => openUserProfile()}>Change</Button>
        </div>
        <FieldDescription>A new address is confirmed with a code first.</FieldDescription>
      </Field>
    </FormPanel>
  )
}

const typeByLabel = Object.fromEntries((Object.keys(accountTypes) as AccountType[]).map((t) => [accountTypes[t].label, t])) as Record<string, AccountType>

/**
 * You as a sewer: whether you also sell patterns, your size, and how much you've sewn. Picking changes nothing until
 * Save; then the account type and experience go to the account, the size to your sewing.
 */
export function SewingProfile() {
  const mounted = useMounted()
  const { user } = useUser()
  const { type, ready } = useAccountType()
  const { level } = useExperience()
  const savedSize = mounted ? loadSavedSize() : null

  const [draftType, setDraftType] = useState<AccountType | null>(null)
  const [draftSize, setDraftSize] = useState<StandardSize | null>(null)
  const [draftLevel, setDraftLevel] = useState<Difficulty | null>(null)
  const [saving, setSaving] = useState(false)

  const shownType = draftType ?? type
  const shownSize = draftSize ?? savedSize
  const shownLevel = draftLevel ?? level
  const dirty = (draftType !== null && draftType !== type) || (draftSize !== null && draftSize !== savedSize) || (draftLevel !== null && draftLevel !== level)

  const save = async () => {
    setSaving(true)
    try {
      if (user && ((draftType && draftType !== type) || (draftLevel && draftLevel !== level))) {
        await user.update({ unsafeMetadata: { ...user.unsafeMetadata, accountType: shownType, ...(shownLevel ? { experience: shownLevel } : {}) } })
      }
      if (draftSize && draftSize !== savedSize) saveSize(draftSize)
      setDraftType(null)
      setDraftSize(null)
      setDraftLevel(null)
      toast.success('Saved.')
    } catch {
      toast.error('Couldn’t save, so your sewing profile is unchanged. This is usually a connection problem.', { action: { label: 'Try again', onClick: () => void save() } })
    } finally {
      setSaving(false)
    }
  }

  return (
    <FormPanel title="Sewing profile" description="Helps Sigrid start each pattern the right way for you." dirty={dirty} saving={saving} onSave={save}>
      <Field>
        <FieldLabel>Account type</FieldLabel>
        {ready ? (
          <CategoryTabs label="Account type" options={Object.keys(typeByLabel)} value={accountTypes[shownType].label} onValueChange={(l) => setDraftType(typeByLabel[l])} />
        ) : (
          <Skeleton className="h-10 w-64" />
        )}
        <FieldDescription>{shownType === 'maker' ? 'You sell your own patterns, and sew other makers’.' : 'You buy patterns and sew them.'}</FieldDescription>
      </Field>
      <Field>
        <FieldLabel>Size</FieldLabel>
        <SizePicker sizes={allSizes} value={shownSize} onValueChange={setDraftSize} label="Size" />
        <FieldDescription>New patterns start in this size.</FieldDescription>
      </Field>
      <Field>
        <FieldLabel>Experience</FieldLabel>
        <ChipGroup
          label="Experience"
          options={experienceLevels.map((l) => ({ value: l.value, label: l.value }))}
          value={shownLevel ? [shownLevel] : []}
          onValueChange={(v) => v[0] && setDraftLevel(v[0])}
        />
        <FieldDescription>{shownLevel ? experienceLevels.find((l) => l.value === shownLevel)?.detail : 'Home suggests patterns at your level first.'}</FieldDescription>
      </Field>
    </FormPanel>
  )
}

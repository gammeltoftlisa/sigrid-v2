'use client'

import { CheckoutDelivery, checkAddress } from '@/components/patterns/checkout-delivery'
import { useSavedAddress, type SavedAddress } from '@/lib/saved-address'

import { useState } from 'react'
import { useClerk, useUser } from '@clerk/nextjs'
import { toast } from 'sonner'

import { Button } from '@/components/ui/button'
import { Field, FieldLabel } from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Skeleton } from '@/components/ui/skeleton'
import { FormPanel } from '@/components/patterns/form-panel'
import { LabelWithTip } from '@/components/patterns/info-tip'
import { experienceLevels, useExperience } from '@/hooks/use-experience'
import { useMounted } from '@/hooks/use-mounted'
import { allSizes, loadSavedSize, saveSize, sizeLabel } from '@/lib/sizes'
import type { Difficulty, StandardSize } from '@/lib/types'

/**
 * Your details, on You: your name, and your email. The name saves with the container's Save; the email changes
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
      <FormPanel title="Your details" description="Your name, as it shows on your profile and on patterns you make." dirty={false} onSave={() => {}}>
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
      toast.error('We couldn’t save, so your name is unchanged. This is usually a connection problem.', { action: { label: 'Try again', onClick: () => void save() } })
    } finally {
      setSaving(false)
    }
  }

  return (
    <FormPanel title="Your details" description="Your name, as it shows on your profile and on patterns you make." dirty={dirty} saving={saving} onSave={save}>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field>
          <FieldLabel htmlFor="first-name">
            <LabelWithTip tip="Shown on your profile and on patterns you make.">First name</LabelWithTip>
          </FieldLabel>
          <Input id="first-name" autoComplete="given-name" value={firstName} onChange={(e) => setFirst(e.target.value)} />
        </Field>
        <Field>
          <FieldLabel htmlFor="last-name">
            <LabelWithTip tip="Shown with your first name on your profile.">Last name</LabelWithTip>
          </FieldLabel>
          <Input id="last-name" autoComplete="family-name" value={lastName} onChange={(e) => setLast(e.target.value)} />
        </Field>
      </div>
      <Field>
        <FieldLabel htmlFor="email">
          <LabelWithTip tip="Where your receipts go. A new address is confirmed with a code first."><span id="email-label">Email</span></LabelWithTip>
        </FieldLabel>
        <div className="flex gap-2">
          <Input id="email" aria-labelledby="email-label" type="email" value={user.primaryEmailAddress?.emailAddress ?? ''} readOnly className="min-w-0 flex-1" />
          <Button type="button" variant="ghost" onClick={() => openUserProfile()}>Change</Button>
        </div>
      </Field>
    </FormPanel>
  )
}

const sizeOptions = allSizes.map((s) => ({ value: s, label: sizeLabel(s) }))
const levelOptions = experienceLevels.map((l) => ({ value: l.value, label: l.value }))

/**
 * You as a sewer, on You: your size and how much you've sewn. Picking changes nothing until Save; then the
 * size goes to your sewing and the experience to your account.
 */
export function SewingProfile() {
  const mounted = useMounted()
  const { user } = useUser()
  const { level } = useExperience()
  const savedSize = mounted ? loadSavedSize() : null

  const [draftSize, setDraftSize] = useState<StandardSize | null>(null)
  const [draftLevel, setDraftLevel] = useState<Difficulty | null>(null)
  const [saving, setSaving] = useState(false)

  const shownSize = draftSize ?? savedSize
  const shownLevel = draftLevel ?? level
  const dirty = (draftSize !== null && draftSize !== savedSize) || (draftLevel !== null && draftLevel !== level)

  const save = async () => {
    setSaving(true)
    try {
      if (user && draftLevel && draftLevel !== level) {
        await user.update({ unsafeMetadata: { ...user.unsafeMetadata, experience: draftLevel } })
      }
      if (draftSize && draftSize !== savedSize) saveSize(draftSize)
      setDraftSize(null)
      setDraftLevel(null)
      toast.success('Saved.')
    } catch {
      toast.error('We couldn’t save, so your sewing details are unchanged. This is usually a connection problem.', { action: { label: 'Try again', onClick: () => void save() } })
    } finally {
      setSaving(false)
    }
  }

  return (
    <FormPanel title="Sewing" description="Your size and level, so patterns open in your size and Home shows what suits you first." dirty={dirty} saving={saving} onSave={save}>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field>
          <FieldLabel>
            <LabelWithTip tip="New patterns start in this size. You can choose another for each pattern."><span id="my-size">Your size</span></LabelWithTip>
          </FieldLabel>
          <Select items={sizeOptions} value={shownSize} onValueChange={(v) => v && setDraftSize(v as StandardSize)}>
            <SelectTrigger aria-labelledby="my-size" className="w-full">
              <SelectValue placeholder="Choose a size" />
            </SelectTrigger>
            <SelectContent>
              {sizeOptions.map((o) => (
                <SelectItem key={o.value} value={o.value}>{o.label}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </Field>
        <Field>
          <FieldLabel>
            <LabelWithTip tip="Home shows patterns at your level first. Nothing is hidden or locked."><span id="my-experience">Your level</span></LabelWithTip>
          </FieldLabel>
          <Select items={levelOptions} value={shownLevel} onValueChange={(v) => v && setDraftLevel(v as Difficulty)}>
            <SelectTrigger aria-labelledby="my-experience" className="w-full">
              <SelectValue placeholder="Choose a level" />
            </SelectTrigger>
            <SelectContent>
              {levelOptions.map((o) => (
                <SelectItem key={o.value} value={o.value}>{o.label}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </Field>
      </div>
    </FormPanel>
  )
}

const emptyAddress: SavedAddress = { name: '', line1: '', postcode: '', city: '', country: 'SE' }
const isBlank = (a: SavedAddress) => !a.name.trim() && !a.line1.trim() && !a.postcode.trim() && !a.city.trim()

/**
 * Where your parcels go, saved on your account so checkout starts filled in. Optional: left empty, checkout asks
 * for it. Emptied and saved, it's taken off your account.
 */
export function DeliveryAddressForm() {
  const { address, loaded, save } = useSavedAddress()
  const [draft, setDraft] = useState<SavedAddress | null>(null)
  const [saving, setSaving] = useState(false)
  const [tried, setTried] = useState(false)
  const shown = draft ?? address ?? emptyAddress
  const dirty = draft !== null && JSON.stringify(draft) !== JSON.stringify(address ?? emptyAddress)
  const errors = isBlank(shown) ? {} : checkAddress(shown)

  const submit = async () => {
    setTried(true)
    if (Object.keys(errors).length) return
    setSaving(true)
    try {
      await save(isBlank(shown) ? null : shown)
      setDraft(null)
      setTried(false)
      toast.success(isBlank(shown) ? 'Address removed.' : 'Saved.')
    } catch {
      toast.error('We couldn’t save, so your address is unchanged. This is usually a connection problem.', { action: { label: 'Try again', onClick: () => void submit() } })
    } finally {
      setSaving(false)
    }
  }

  return (
    <FormPanel
      title="Delivery address"
      description="Optional. Saved here, it’s filled in for you at checkout. Leave it empty and checkout asks for it."
      dirty={dirty}
      saving={saving || !loaded}
      onSave={submit}
    >
      <CheckoutDelivery value={shown} onChange={setDraft} errors={tried ? errors : undefined} />
    </FormPanel>
  )
}

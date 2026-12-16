'use client'

import { useState } from 'react'
import { useUser } from '@clerk/nextjs'
import { toast } from 'sonner'

import { Field, FieldLabel } from '@/components/ui/field'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { FormPanel } from '@/components/patterns/form-panel'
import { LabelWithTip } from '@/components/patterns/info-tip'
import { experienceLevels, useExperience } from '@/hooks/use-experience'
import { useMounted } from '@/hooks/use-mounted'
import { allSizes, loadSavedSize, saveSize, sizeLabel } from '@/lib/sizes'
import type { Difficulty, StandardSize } from '@/lib/types'

const sizeOptions = allSizes.map((s) => ({ value: s, label: sizeLabel(s) }))
const levelOptions = experienceLevels.map((l) => ({ value: l.value, label: l.value }))

/**
 * You as a sewer, in Settings: your size and how much you've sewn. Picking changes nothing until Save; then the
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
      toast.error('Couldn’t save, so your sewing details are unchanged. This is usually a connection problem.', { action: { label: 'Try again', onClick: () => void save() } })
    } finally {
      setSaving(false)
    }
  }

  return (
    <FormPanel title="Sewing" dirty={dirty} saving={saving} onSave={save}>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field>
          <FieldLabel>
            <LabelWithTip tip="New patterns start in this size. You can choose another for each pattern."><span id="my-size">My size</span></LabelWithTip>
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
            <LabelWithTip tip="Home shows patterns at your level first. Nothing is hidden or locked."><span id="my-experience">Experience</span></LabelWithTip>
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

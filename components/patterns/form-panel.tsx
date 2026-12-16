'use client'

import { Button } from '@/components/ui/button'
import { Spinner } from '@/components/ui/spinner'

/**
 * A container of things you fill in and save together, like Your details on You: a real title (title-md) with one
 * line under it, the fields, then Save at the bottom right. Save stays disabled until something has changed, and
 * says "Unsaved changes" beside it while it waits. Enter in a field saves too.
 */
export function FormPanel({
  title,
  description,
  dirty,
  saving = false,
  onSave,
  saveLabel = 'Save',
  children,
}: {
  title: string
  description?: string
  /** Something differs from what's saved */
  dirty: boolean
  saving?: boolean
  onSave: () => void
  saveLabel?: string
  children: React.ReactNode
}) {
  return (
    <form
      className="form-panel"
      aria-labelledby={`${title}-title`.replace(/\s+/g, '-')}
      onSubmit={(e) => {
        e.preventDefault()
        if (dirty && !saving) onSave()
      }}
    >
      <header className="flex flex-col gap-1">
        <h2 id={`${title}-title`.replace(/\s+/g, '-')} className="title-md">{title}</h2>
        {description && <p className="text-sm text-muted-foreground">{description}</p>}
      </header>
      <div className="flex flex-col gap-6">{children}</div>
      <footer className="flex items-center justify-end gap-3">
        {dirty && !saving && <span className="text-xs text-muted-foreground" aria-live="polite">Unsaved changes</span>}
        <Button type="submit" disabled={!dirty || saving}>
          {saving && <Spinner data-icon="inline-start" />}
          {saveLabel}
        </Button>
      </footer>
    </form>
  )
}

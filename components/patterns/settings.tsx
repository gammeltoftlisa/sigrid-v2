import Link from 'next/link'
import { IconChevronRight } from '@tabler/icons-react'

import { InfoTip } from './info-tip'

/**
 * Settings, in the same container language as every form on Sigrid (FormPanel): a white container with a real title,
 * then one setting per row. A settings page puts its sections side by side in `settings-grid`.
 */
export function SettingsSection({ title, children }: { title: string; children: React.ReactNode }) {
  const id = `settings-${title.toLowerCase().replace(/\W+/g, '-')}`
  return (
    <section className="form-panel settings-section" aria-labelledby={id}>
      <h2 id={id} className="title-md">{title}</h2>
      <div className="settings-rows">{children}</div>
    </section>
  )
}

/**
 * One setting: its name with an (i) that explains it, and its control at the end. Every button and dropdown in a row
 * is the same width, so they line up down the page. Never text under the name: it goes in `tip`.
 */
export function SettingsRow({ title, tip, children }: { title: string; tip?: React.ReactNode; children?: React.ReactNode }) {
  return (
    <div className="settings-row">
      <div className="flex min-w-0 items-center gap-1.5">
        <h3 className="text-sm font-medium">{title}</h3>
        {tip && <InfoTip label={`About ${title.toLowerCase()}`}>{tip}</InfoTip>}
      </div>
      {children && <div className="settings-control">{children}</div>}
    </div>
  )
}

/** Pages to go to, as the same rows with a chevron at the end */
export function SettingsLinks({ label, links }: { label: string; links: { href: string; label: string }[] }) {
  return (
    <nav aria-label={label} className="contents">
      {links.map((l) => (
        <Link key={l.href} href={l.href} className="settings-row settings-link group/row text-sm font-medium outline-none">
          {l.label}
          <IconChevronRight className="size-4 shrink-0 text-muted-foreground transition-transform group-hover/row:translate-x-0.5" aria-hidden />
        </Link>
      ))}
    </nav>
  )
}

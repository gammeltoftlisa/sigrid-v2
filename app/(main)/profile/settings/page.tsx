'use client'

import { IconTrash } from '@tabler/icons-react'
import { useTheme } from 'next-themes'
import { toast } from 'sonner'

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog'
import { Button } from '@/components/ui/button'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { LoginRow, LogOutRow } from '@/components/patterns/account-panel'
import { PageContainer, PageHeader } from '@/components/patterns/page-header'
import { legalPages } from '@/components/patterns/legal-page'
import { ConsentRow, DeleteAccountRow, DownloadDataRow } from '@/components/patterns/privacy-settings'
import { SewingProfile } from '@/components/patterns/profile-details'
import { SettingsLinks, SettingsRow, SettingsSection } from '@/components/patterns/settings'
import { useMounted } from '@/hooks/use-mounted'
import { eraseAccountSewing } from '@/lib/sewing-sync'

const appearanceOptions = [
  { value: 'system', label: 'Same as device' },
  { value: 'light', label: 'Light' },
  { value: 'dark', label: 'Dark' },
]

/**
 * Settings, reached from You: only settings, one container per kind, one under the other. Who you are is on You and
 * isn't repeated here; your name and email change through Login and security.
 */
export default function SettingsPage() {
  const { theme, setTheme } = useTheme()
  const mounted = useMounted()

  // Right to erasure: what's saved on the account goes first, and if that fails nothing is deleted
  const deleteData = async () => {
    try {
      await eraseAccountSewing()
    } catch {
      toast.error('Couldn’t reach your account, so nothing was deleted. This is usually a connection problem.', {
        action: { label: 'Try again', onClick: () => void deleteData() },
      })
      return
    }
    try {
      Object.keys(localStorage).filter((k) => k.startsWith('sigrid_')).forEach((k) => localStorage.removeItem(k))
      Object.keys(sessionStorage).filter((k) => k.startsWith('sigrid_')).forEach((k) => sessionStorage.removeItem(k))
    } catch {}
    toast.success('Your data is deleted from your account and this device.')
    // A full reload on purpose, so nothing from the deleted data survives in memory
    // eslint-disable-next-line @next/next/no-location-assign-relative-destination
    window.location.assign('/onboarding')
  }

  return (
    <PageContainer>
      <PageHeader title="Settings" breadcrumbs={[{ label: 'You', href: '/profile' }, { label: 'Settings' }]} />

      <div className="settings-stack">
        <SewingProfile />

        <SettingsSection title="App and account">
          <SettingsRow title="Appearance" tip="Light, dark, or the same as your device.">
            <Select items={appearanceOptions} value={mounted ? (theme ?? 'system') : null} onValueChange={(t) => t && setTheme(t)}>
              <SelectTrigger aria-label="Appearance">
                <SelectValue placeholder="Same as device" />
              </SelectTrigger>
              <SelectContent>
                {appearanceOptions.map((o) => (
                  <SelectItem key={o.value} value={o.value}>{o.label}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </SettingsRow>
          <LoginRow />
          <LogOutRow />
        </SettingsSection>

        {/* Optional answers, each its own switch, off unless the person said yes */}
        <SettingsSection title="Privacy">
          <ConsentRow kind="analytics" />
          <ConsentRow kind="marketing" />
        </SettingsSection>

        <SettingsSection title="Your data">
          <DownloadDataRow />
          <SettingsRow title="Delete my sewing" tip="Removes your projects, progress and size. Your account and the patterns you’ve bought stay.">
            <AlertDialog>
              <AlertDialogTrigger render={<Button variant="destructive" />}>
                <IconTrash data-icon="inline-start" />
                Delete sewing
              </AlertDialogTrigger>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>Delete your sewing?</AlertDialogTitle>
                  <AlertDialogDescription>
                    Your projects, progress, size, sewing history, fabric bag and profile picture on this device will be deleted, along with your projects, progress, size and sewing history on your account. Your login and patterns you’ve bought stay. This can’t be undone.
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel>Keep it</AlertDialogCancel>
                  <AlertDialogAction variant="destructive" onClick={deleteData}>
                    Delete my sewing
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          </SettingsRow>
          <DeleteAccountRow />
        </SettingsSection>

        <SettingsSection title="About Sigrid">
          <SettingsLinks label="About Sigrid" links={legalPages} />
        </SettingsSection>
      </div>
    </PageContainer>
  )
}

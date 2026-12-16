'use client'

import { useClerk, useUser } from '@clerk/nextjs'
import { IconLogout, IconShieldLock } from '@tabler/icons-react'

import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { SettingsRow } from '@/components/patterns/settings'
import { flushSewing } from '@/lib/sewing-sync'

/**
 * Who this is, for the card on You: the name (the page's heading, as on any profile) and the email.
 * Without a name on the account, the part of the email before the @ stands in.
 */
export function AccountIdentity() {
  const { isLoaded, isSignedIn, user } = useUser()
  // The proxy only lets logged-in people here, so this is just the moment before Clerk has loaded
  if (!isLoaded || !isSignedIn) {
    return (
      <div className="flex flex-col gap-2" aria-busy="true">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-4 w-56" />
      </div>
    )
  }
  const email = user.primaryEmailAddress?.emailAddress
  const name = user.fullName || email?.split('@')[0] || 'Your profile'
  return (
    <div className="flex min-w-0 flex-col gap-1">
      <h1 className="title-lg truncate">{name}</h1>
      <p className="truncate text-sm text-muted-foreground" title={email}>{email}</p>
    </div>
  )
}

/** Manage the login. The account screens themselves are Clerk's (see lib/clerk-appearance). */
export function LoginRow() {
  const { openUserProfile } = useClerk()
  return (
    <SettingsRow title="Login and security" tip="Your password, sign-in methods and the devices you’re logged in on.">
      <Button variant="outline" onClick={() => openUserProfile()}>
        <IconShieldLock data-icon="inline-start" />
        Manage
      </Button>
    </SettingsRow>
  )
}

export function LogOutRow() {
  const { signOut } = useClerk()
  return (
    <SettingsRow title="Log out" tip="Your sewing is saved on your account, so it’s all here when you log in again.">
      <Button variant="outline" onClick={async () => { await flushSewing(); await signOut({ redirectUrl: '/sign-in' }) }}>
        <IconLogout data-icon="inline-start" />
        Log out
      </Button>
    </SettingsRow>
  )
}

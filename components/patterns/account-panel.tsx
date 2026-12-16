'use client'

import { useClerk, useUser } from '@clerk/nextjs'

import { Button } from '@/components/ui/button'
import { Pill } from '@/components/patterns/profile-header'
import { SettingsRow } from '@/components/patterns/settings'
import { accountTypes, useAccountType } from '@/hooks/use-account-type'
import { flushSewing } from '@/lib/sewing-sync'

/**
 * Who this is, for the card on You: the name (the page's heading, as on any profile), the email and the kind of
 * user. Without a name on the account, the part of the email before the @ stands in.
 */
export function AccountIdentity() {
  const { isLoaded, isSignedIn, user } = useUser()
  const { type, ready } = useAccountType()
  // The proxy only lets logged-in people here, so this is just the moment before Clerk has loaded
  if (!isLoaded || !isSignedIn) return <p className="text-sm text-muted-foreground">Checking…</p>
  const email = user.primaryEmailAddress?.emailAddress
  const name = user.fullName || email?.split('@')[0] || 'Your profile'
  return (
    <div className="flex w-full min-w-0 flex-col gap-1">
      <h1 className="title-lg truncate">{name}</h1>
      <p className="truncate text-sm text-muted-foreground" title={email}>{email}</p>
      {ready && (
        <div className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1">
          <Pill>{accountTypes[type].label}</Pill>
          <span className="text-xs text-muted-foreground">{accountTypes[type].detail}</span>
        </div>
      )}
    </div>
  )
}

/** Manage the login. The account screens themselves are Clerk's (see lib/clerk-appearance). */
export function LoginRow() {
  const { openUserProfile } = useClerk()
  return (
    <SettingsRow title="Login and security" description="Your password, sign-in methods and devices.">
      <Button variant="outline" onClick={() => openUserProfile()}>Manage account</Button>
    </SettingsRow>
  )
}

export function LogOutRow() {
  const { signOut } = useClerk()
  return (
    <SettingsRow title="Log out" description="Your sewing stays on your account.">
      <Button variant="outline" onClick={async () => { await flushSewing(); await signOut({ redirectUrl: '/sign-in' }) }}>Log out</Button>
    </SettingsRow>
  )
}

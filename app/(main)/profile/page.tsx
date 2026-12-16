'use client'

import Link from 'next/link'
import { IconSettings } from '@tabler/icons-react'

import { Button } from '@/components/ui/button'
import { AccountIdentity } from '@/components/patterns/account-panel'
import { PageContainer } from '@/components/patterns/page-header'
import { ProfileHeader } from '@/components/patterns/profile-header'
import { ProfilePhoto } from '@/components/patterns/profile-photo'
import { SewingProfile, YourDetails } from '@/components/patterns/profile-details'
import { MadePatterns, OwnedPatterns } from '@/components/patterns/your-patterns'
import { useAccountType } from '@/hooks/use-account-type'

/**
 * You: who you are and what's yours. No page title: your name is the heading, in your card, as on any profile
 * (the tab already says where you are). Beside the card, on the right, everything about you, editable in place: your name and
 * email, whether you sew or also sell, your size and how much you've sewn. Then what you've made (pattern makers)
 * and the patterns you own. How the app itself behaves (appearance, login, privacy, your data) is in Settings.
 */
export default function YouPage() {
  const { type, ready } = useAccountType()
  const settings = (
    <Button variant="outline" nativeButton={false} render={<Link href="/profile/settings" />}>
      <IconSettings data-icon="inline-start" />
      Settings
    </Button>
  )

  return (
    <PageContainer>
      <div className="grid-12">
        {/* The same card as a maker's page; Settings sits right under who you are, like Edit profile */}
        {/* The same card as a maker's page; Settings sits right under who you are */}
        <ProfileHeader className="col-side" avatar={<ProfilePhoto />} name={<AccountIdentity />} action={settings} />

        {/* Beside the card: everything about you, editable in place, then what's yours */}
        <div className="col-main flex flex-col gap-3">
          <YourDetails />
          <SewingProfile />
          {ready && type === 'maker' && <MadePatterns />}
          <OwnedPatterns primary={!(ready && type === 'maker')} />
        </div>
      </div>
    </PageContainer>
  )
}

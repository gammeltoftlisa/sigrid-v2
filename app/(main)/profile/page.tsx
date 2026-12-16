'use client'

import Link from 'next/link'
import { IconRuler2, IconSettings } from '@tabler/icons-react'

import { Button } from '@/components/ui/button'
import { AccountIdentity } from '@/components/patterns/account-panel'
import { PageContainer } from '@/components/patterns/page-header'
import { ProfileHeader } from '@/components/patterns/profile-header'
import { YourDetails, SewingProfile } from '@/components/patterns/profile-details'
import { ProfilePhoto } from '@/components/patterns/profile-photo'
import { MadePatterns, OwnedPatterns } from '@/components/patterns/your-patterns'
import { useMounted } from '@/hooks/use-mounted'
import { loadPatterns } from '@/lib/studio/patterns'

/**
 * You: your card in the side column (your name is the heading, as on any profile). Beside it, who you are (your
 * details, your size and experience) and what's yours (your patterns, then what you've made). How the app works
 * (appearance, privacy, your data, login) is in Settings.
 * There's no account type: anyone can make patterns, and once you've made one, Made by you shows under your patterns.
 */
export default function YouPage() {
  const mounted = useMounted()
  const hasMade = mounted && loadPatterns().length > 0

  return (
    <PageContainer>
      <div className="grid-12">
        {/* Your card on the left, the same card as a maker's page; what's yours on the right */}
        <ProfileHeader
          className="col-side"
          avatar={<ProfilePhoto />}
          name={<AccountIdentity />}
          action={
            <div className="flex flex-col gap-2">
              <Button variant="outline" nativeButton={false} render={<Link href="/profile/settings" />}>
                <IconSettings data-icon="inline-start" />
                Settings
              </Button>
              <Button variant="outline" nativeButton={false} render={<Link href="/studio" />}>
                <IconRuler2 data-icon="inline-start" />
                Pattern studio
              </Button>
            </div>
          }
        />
        <div className="col-main flex flex-col gap-(--grid-gutter)">
          {/* Who you are: your details and your sewing, each saved with its own Save */}
          <YourDetails />
          <SewingProfile />
          <OwnedPatterns />
          {hasMade && <MadePatterns />}
        </div>
      </div>
    </PageContainer>
  )
}

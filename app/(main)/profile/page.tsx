'use client'

import Link from 'next/link'
import { IconRuler2, IconSettings } from '@tabler/icons-react'

import { Button } from '@/components/ui/button'
import { AccountIdentity } from '@/components/patterns/account-panel'
import { PageContainer } from '@/components/patterns/page-header'
import { ProfileBar } from '@/components/patterns/profile-header'
import { ProfilePhoto } from '@/components/patterns/profile-photo'
import { MadePatterns, OwnedPatterns } from '@/components/patterns/your-patterns'
import { useMounted } from '@/hooks/use-mounted'
import { loadPatterns } from '@/lib/studio/patterns'

/**
 * You: who you are in one small card (your name is the heading, as on any profile), then what's yours. Nothing to
 * fill in here: your details, size and everything else you can change are in Settings.
 * There's no account type: anyone can make patterns, and once you've made one, Made by you shows under your patterns.
 */
export default function YouPage() {
  const mounted = useMounted()
  const hasMade = mounted && loadPatterns().length > 0

  return (
    <PageContainer>
      <div className="flex flex-col gap-3">
        <ProfileBar
          avatar={<ProfilePhoto className="size-full max-w-none" />}
          name={<AccountIdentity />}
          actions={
            <>
              <Button variant="outline" nativeButton={false} render={<Link href="/studio" />}>
                <IconRuler2 data-icon="inline-start" />
                Pattern studio
              </Button>
              <Button variant="outline" nativeButton={false} render={<Link href="/profile/settings" />}>
                <IconSettings data-icon="inline-start" />
                Settings
              </Button>
            </>
          }
        />
        <OwnedPatterns />
        {hasMade && <MadePatterns />}
      </div>
    </PageContainer>
  )
}

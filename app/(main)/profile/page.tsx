'use client'

import { Suspense } from 'react'
import Link from 'next/link'
import { usePathname, useRouter, useSearchParams } from 'next/navigation'
import { IconRuler2, IconSettings } from '@tabler/icons-react'

import { Button } from '@/components/ui/button'
import { AccountIdentity } from '@/components/patterns/account-panel'
import { PageContainer } from '@/components/patterns/page-header'
import { ProfileHeader } from '@/components/patterns/profile-header'
import { DeliveryAddressForm, YourDetails, SewingProfile } from '@/components/patterns/profile-details'
import { YourOrders } from '@/components/patterns/your-orders'
import { ProfilePhoto } from '@/components/patterns/profile-photo'
import { MadePatterns, OwnedPatterns } from '@/components/patterns/your-patterns'
import { YourTools } from '@/components/patterns/your-tools'
import { PageTabs } from '@/components/patterns/page-tabs'
import { useMounted } from '@/hooks/use-mounted'
import { loadPatterns } from '@/lib/studio/patterns'

/**
 * You: your card in the side column (your name is the heading, as on any profile). Beside it, who you are (your
 * details, your size and experience) and what's yours (your patterns, then what you've made). How the app works
 * (appearance, privacy, your data, login) is in Settings.
 * There's no account type: anyone can make patterns, and once you've made one, Made by you shows under your patterns.
 */
/** What's beside your card, one part at a time; the address keeps the part, so a link can open it (?tab=tools) */
const TABS = { Details: 'details', Tools: 'tools', Patterns: 'patterns', Orders: 'orders' } as const
type Tab = keyof typeof TABS

// Reading the address needs a Suspense boundary, or the build can't prerender the page
export default function YouPageWithTabs() {
  return (
    <Suspense>
      <YouPage />
    </Suspense>
  )
}

function YouPage() {
  const mounted = useMounted()
  const hasMade = mounted && loadPatterns().length > 0
  const router = useRouter()
  const pathname = usePathname()
  const slug = useSearchParams().get('tab')
  const tab = (Object.keys(TABS) as Tab[]).find((t) => TABS[t] === slug) ?? 'Details'
  const show = (t: Tab) => router.replace(t === 'Details' ? pathname : `${pathname}?tab=${TABS[t]}`, { scroll: false })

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
          <PageTabs
            label="Your profile"
            value={tab}
            onValueChange={show}
            tabs={[
              // Who you are: your details and your sewing, each saved with its own Save
              { value: 'Details', label: 'Details', content: <><YourDetails /><SewingProfile /><DeliveryAddressForm /></> },
              { value: 'Tools', label: 'Tools', content: <YourTools /> },
              { value: 'Patterns', label: 'Patterns', content: <><OwnedPatterns />{hasMade && <MadePatterns />}</> },
              // What you've ordered: when, what and where it went
              { value: 'Orders', label: 'Orders', content: <YourOrders /> },
            ]}
          />
        </div>
      </div>
    </PageContainer>
  )
}

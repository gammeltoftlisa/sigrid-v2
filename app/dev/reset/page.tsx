'use client'

import { useState } from 'react'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { useUser } from '@clerk/nextjs'

import { PageContainer, PageHeader } from '@/components/patterns/page-header'
import { Panel } from '@/components/patterns/panel'
import { StatusMessage } from '@/components/patterns/status-message'
import { Button } from '@/components/ui/button'
import { useOpenOrder } from '@/lib/open-order'

/** This device's part of buying: the bag, the wizard, its lists, and the sewing of what was bought */
function forgetHere(garmentIds: string[]) {
  const gone = (k: string) =>
    ['sigrid_fabric_bag', 'sigrid_pattern_bag', 'sigrid_open_order', 'sigrid_delivery_methods', 'sigrid_test_order'].includes(k) ||
    k.startsWith('sigrid_list_') ||
    k.startsWith('sigrid_ready_') ||
    garmentIds.some((id) => k === `sigrid_project_${id}` || k === `sigrid_make_${id}`)
  for (const k of Object.keys(localStorage)) if (gone(k)) localStorage.removeItem(k)
  for (const k of Object.keys(sessionStorage)) if (k.startsWith('sigrid_wizard_at_')) sessionStorage.removeItem(k)
  window.dispatchEvent(new Event('sigrid-bag-change'))
}

/** Dev only: start the way to buying again, as if nothing had been bought */
export default function DevReset() {
  const [state, setState] = useState<'idle' | 'busy' | 'done' | 'failed'>('idle')
  const { user } = useUser()
  const { forget } = useOpenOrder()
  if (process.env.NODE_ENV !== 'development') notFound()

  const reset = async () => {
    setState('busy')
    try {
      const res = await fetch('/api/dev/reset', { method: 'POST' })
      if (!res.ok) throw new Error(String(res.status))
      const { garmentIds } = (await res.json()) as { garmentIds: string[] }
      forgetHere(garmentIds)
      // The account was changed on the server: this tab reads it again, so the order in progress is gone here too
      forget()
      await user?.reload()
      setState('done')
    } catch {
      setState('failed')
    }
  }

  return (
    <PageContainer>
      <PageHeader title="Start buying again" compact />
      <div className="col-center flex flex-col gap-4">
        <Panel
          glass
          label="Reset purchases"
          description="For testing. Every pattern you’ve bought, every order, the order in progress, the bag and the sewing of bought patterns are removed. Your tools, size and address stay."
        >
          <div className="flex flex-col gap-4">
            {state === 'done' && <StatusMessage status="success" title="Everything is as before buying">Open a pattern and start again.</StatusMessage>}
            {state === 'failed' && <StatusMessage status="error" title="Nothing was reset">Sigrid couldn’t be reached. Check that you’re logged in, then try again.</StatusMessage>}
            <div className="flex gap-2">
              <Button variant="destructive" onClick={reset} disabled={state === 'busy'}>
                Reset purchases
              </Button>
              <Button variant="outline" nativeButton={false} render={<Link href="/explore" />}>
                Go to Patterns
              </Button>
            </div>
          </div>
        </Panel>
      </div>
    </PageContainer>
  )
}

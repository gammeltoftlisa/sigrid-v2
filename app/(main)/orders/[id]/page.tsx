'use client'

import { use, useEffect, useState } from 'react'

import { PageContainer, PageHeader } from '@/components/patterns/page-header'
import { StatusMessage } from '@/components/patterns/status-message'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { OrderDetail } from '@/components/patterns/order-detail'
import { orderName, useOrder } from '@/lib/orders'

/**
 * One order: right after paying it's the thank-you page, later it's the order as kept on You. What was bought (the
 * same summary as at checkout), where it was sent, and the patterns, ready to start. What happens with the parcels
 * after that is each shop's: they email their own confirmation and tracking.
 */
export default function OrderPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>
  searchParams: Promise<{ checkout_session?: string }>
}) {
  const { id } = use(params)
  const justPaid = !!use(searchParams).checkout_session
  // Right after paying, Stripe may take a moment to say so: asked again a few times, then left to the webhook
  const [asked, setAsked] = useState(0)
  const { data: order, failed, retry } = useOrder(id, asked)
  const waiting = order?.status === 'open' && justPaid
  useEffect(() => {
    if (!waiting || asked >= 5) return
    const t = setTimeout(() => setAsked((n) => n + 1), 2000)
    return () => clearTimeout(t)
  }, [waiting, asked])


  // The last crumb is the order itself, by its number
  const crumbs = [{ label: 'You', href: '/profile' }, { label: 'Orders', href: '/profile?tab=orders' }, { label: order ? orderName(order) : 'Order' }]
  const paid = order?.status === 'paid'

  if (failed && !order)
    return (
      <PageContainer>
        <PageHeader breadcrumbs={crumbs} title="Your order" compact />
        <div className="grid-12">
          <div className="col-center">
            <StatusMessage
              status="error"
              title="We couldn’t open this order"
              action={
                <Button variant="outline" size="sm" onClick={retry}>
                  Try again
                </Button>
              }
            >
              The connection may have dropped, or the order isn’t on this account. If you paid, the payment is safe.
            </StatusMessage>
          </div>
        </div>
      </PageContainer>
    )

  return (
    <PageContainer>
      <PageHeader
        breadcrumbs={crumbs}
        title={
          justPaid && paid ? (
            <>
              Thank you for your <em className="display-italic">order</em>
            </>
          ) : order?.number ? (
            // Later, the page is named after the order itself
            orderName(order)
          ) : (
            <>
              Your <em className="display-italic">order</em>
            </>
          )
        }
        compact
      />
      {!order ? (
        <div className="grid-12" aria-busy="true">
          <Skeleton className="h-96 rounded-(--radius) md:col-span-6 lg:col-span-7" />
          <Skeleton className="h-64 rounded-(--radius) md:col-span-6 lg:col-span-5" />
        </div>
      ) : (
        <OrderDetail order={order} />
      )}
    </PageContainer>
  )
}

'use client'

import { IconPackage } from '@tabler/icons-react'

import { Panel, PanelRow } from '@/components/patterns/panel'
import { StatusMessage } from '@/components/patterns/status-message'
import { Button } from '@/components/ui/button'
import { Empty, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from '@/components/ui/empty'
import { Skeleton } from '@/components/ui/skeleton'
import { formatMoney } from '@/lib/fabric/pricing'
import { orderDate, orderName, orderWhat, useOrders, type OrderView } from '@/lib/orders'

/**
 * Everything you've ordered at Sigrid, newest first: when, what, where it went, what it cost. Each row opens the
 * order. Tracking isn't here: each shop sends its own.
 */
export function YourOrders() {
  const { data: orders, failed, retry } = useOrders()
  return <OrdersPanel orders={orders} failed={failed} onRetry={retry} />
}

/** The list itself, given the orders: null while they load */
export function OrdersPanel({ orders, failed = false, onRetry }: { orders: OrderView[] | null; failed?: boolean; onRetry?: () => void }) {
  return (
    <Panel label="Your orders" description="Everything you’ve paid for here, newest first. Each shop emails its own confirmation and tracking.">
      {failed ? (
        <StatusMessage
          status="error"
          title="Your orders didn’t load"
          action={
            <Button variant="outline" size="sm" onClick={onRetry}>
              Try again
            </Button>
          }
        >
          Nothing about them has changed. This is usually a connection problem.
        </StatusMessage>
      ) : !orders ? (
        <div className="flex flex-col gap-2" aria-busy="true">
          <Skeleton className="h-14 rounded-(--card-radius)" />
          <Skeleton className="h-14 rounded-(--card-radius)" />
        </div>
      ) : orders.length === 0 ? (
        <Empty>
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <IconPackage />
            </EmptyMedia>
            <EmptyTitle>No orders yet</EmptyTitle>
            <EmptyDescription>What you pay for at checkout shows here, with where it was sent.</EmptyDescription>
          </EmptyHeader>
        </Empty>
      ) : (
        <div className="flex flex-col">
          {orders.map((o) => (
            <PanelRow
              key={o.id}
              href={`/orders/${o.id}`}
              title={orderName(o)}
              detail={[orderDate(o), [orderWhat(o), o.address && `to ${o.address.city}`].filter(Boolean).join(', ')].join(' · ')}
              trailing={<span className="text-sm tabular-nums">{formatMoney(o.total, 'EUR')}</span>}
            />
          ))}
        </div>
      )}
    </Panel>
  )
}

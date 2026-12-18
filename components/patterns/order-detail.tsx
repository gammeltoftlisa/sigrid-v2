'use client'

import Link from 'next/link'
import { IconReceipt } from '@tabler/icons-react'

import { GarmentImage } from '@/components/garment/GarmentImage'
import { AddressLines } from '@/components/patterns/checkout-delivery'
import { CheckoutSummary } from '@/components/patterns/checkout-summary'
import { Panel, PanelRow } from '@/components/patterns/panel'
import { StatusMessage } from '@/components/patterns/status-message'
import { Button } from '@/components/ui/button'
import { getGarmentById } from '@/lib/data'
import { orderDate, type OrderView } from '@/lib/orders'

/**
 * One order, laid out like the checkout it came from: on the left what was bought, with the totals; on the right
 * where it was sent and the patterns, ready to start. Tracking is each shop's, so it's only said where it comes from.
 *
 *   What you ordered                    | Sent to
 *   Paid 18 December 2026.              | Anna Berg, Sömmargatan 4 …
 *   [img] Toiletry Bag pattern   €8.00  | Your pattern
 *   Lamazi Fabrics …                    | [img] Toiletry Bag    [Start sewing]
 *   Total                       €39.50  |
 */
export function OrderDetail({ order }: { order: OrderView }) {
  const paid = order.status === 'paid'
  const patterns = order.order.patterns
  const parcels = order.order.shops
  return (
    <div className="grid-12 md:items-start">
      <div className="md:col-span-6 lg:col-span-7">
        <CheckoutSummary
          order={order.order}
          country={order.address?.country}
          label="What you ordered"
          description={`Paid ${orderDate(order)}. The receipt is in your email.`}
        />
      </div>
      <div className="flex flex-col gap-(--grid-gutter) md:col-span-6 lg:col-span-5">
        {order.status !== 'paid' && (
          <StatusMessage
            status={order.status === 'failed' ? 'error' : 'info'}
            title={order.status === 'failed' ? 'The payment didn’t go through' : 'Confirming your payment'}
          >
            {order.status === 'failed'
              ? 'Nothing was charged and nothing was ordered.'
              : 'Your bank is still confirming it. This page updates once it has; nothing is ordered twice.'}
          </StatusMessage>
        )}
        {parcels.length > 0 && order.address && (
          <Panel label="Sent to" description="Everything physical is sent here, a parcel from each shop. Each shop emails you its confirmation and tracking.">
            <AddressLines value={order.address} />
          </Panel>
        )}
        {patterns.length > 0 && (
          <Panel
            glass
            label={patterns.length === 1 ? 'Your pattern' : 'Your patterns'}
            description="Yours to keep, in every size. Start whenever you like."
          >
            <div className="flex flex-col">
              {patterns.map((p, n) => {
                const garment = getGarmentById(p.garmentId)
                return (
                  <PanelRow
                    key={p.garmentId}
                    leading={
                      <GarmentImage
                        name={p.name}
                        photoSrc={garment?.photo}
                        sizes="40px"
                        className="relative size-10 shrink-0 overflow-hidden rounded-(--thumb-radius)"
                      />
                    }
                    title={p.name}
                    detail="Pattern and guide"
                    trailing={
                      // The one main action here: start the first pattern; any others are a step quieter
                      <Button size="sm" variant={n === 0 ? 'default' : 'outline'} disabled={!paid} nativeButton={false} render={<Link href={`/garment/${p.garmentId}`} />}>
                        Start sewing
                      </Button>
                    }
                  />
                )
              })}
            </div>
          </Panel>
        )}
        <div>
          <Button variant="outline" nativeButton={false} render={<Link href="/profile?tab=orders" />}>
            <IconReceipt data-icon="inline-start" />
            All your orders
          </Button>
        </div>
      </div>
    </div>
  )
}

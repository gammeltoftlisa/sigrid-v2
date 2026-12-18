'use client'

import Link from 'next/link'

import { GarmentImage } from '@/components/garment/GarmentImage'
import { AddressLines } from '@/components/patterns/checkout-delivery'
import { CheckoutSummary } from '@/components/patterns/checkout-summary'
import { Panel, PanelRow } from '@/components/patterns/panel'
import { StatusMessage } from '@/components/patterns/status-message'
import { Button } from '@/components/ui/button'
import { getGarmentById } from '@/lib/data'
import { orderDate, orderName, type OrderView } from '@/lib/orders'

/**
 * One order, laid out like the checkout it came from, but led by what comes next. On the right (first on phones):
 * the patterns, ready to start, then how the parcels come. On the left: the summary, as a receipt.
 *
 *   Your pattern                         | Summary
 *   Yours to keep, in every size.        | Order #1001, paid on 18 December 2026. Your receipt is in your email.
 *   [img] Toiletry Bag  [Start sewing]   | Digital · in the app now
 *                                        | [img] Toiletry Bag         €8.00
 *   Delivery                             | Delivered · a parcel from each shop, on its way
 *   Lamazi Fabrics   Standard, 4–6 days  | Lamazi Fabrics
 *   ──────────────                       | [img] Washed linen         €14.50
 *   Anna Berg, Sömmargatan 4 …           | ─────────
 *   Each shop emails you its tracking.   | Total paid                €39.50
 */
export function OrderDetail({ order }: { order: OrderView }) {
  const paid = order.status === 'paid'
  const patterns = order.order.patterns
  const parcels = order.order.shops
  return (
    <div className="grid-12 md:items-start">
      {/* What comes next leads: first on phones, beside the summary from md */}
      <div className="flex flex-col gap-(--grid-gutter) md:order-last md:col-span-6 lg:col-span-5">
        {!paid && (
          <StatusMessage
            status={order.status === 'failed' ? 'error' : 'info'}
            title={order.status === 'failed' ? 'The payment didn’t go through' : 'Confirming your payment'}
          >
            {order.status === 'failed'
              ? 'Nothing was charged and nothing was ordered.'
              : 'Your bank is still confirming it. This page updates by itself, and nothing is ordered twice.'}
          </StatusMessage>
        )}
        {patterns.length > 0 && (
          <Panel glass label={patterns.length === 1 ? 'Your pattern' : 'Your patterns'} description="Yours to keep, in every size.">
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
                      // The one main action on the page: start the first pattern; any others are a step quieter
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
        {parcels.length > 0 && order.address && (
          <Panel label="Delivery">
            <div className="flex flex-col gap-4">
              {/* How each shop sends its parcel, as chosen at checkout */}
              <dl className="flex flex-col gap-2 text-sm">
                {parcels.map((s) => (
                  <div key={s.sourceId} className="flex justify-between gap-3">
                    <dt>{s.shop}</dt>
                    <dd className="text-right text-muted-foreground">
                      {s.method.label}, {s.method.days}
                    </dd>
                  </div>
                ))}
              </dl>
              <div className="divider-top flex flex-col gap-4 pt-4">
                <AddressLines value={order.address} />
                <p className="text-xs text-muted-foreground">
                  {parcels.length === 1 ? 'The shop emails you its tracking once the parcel is on its way.' : 'Each shop emails you its tracking once its parcel is on its way.'}
                </p>
              </div>
            </div>
          </Panel>
        )}
      </div>
      <div className="md:col-span-6 lg:col-span-7">
        <CheckoutSummary
          order={order.order}
          country={order.address?.country}
          paid={paid}
          description={paid ? `${orderName(order)}, paid on ${orderDate(order)}. Your receipt is in your email.` : `Ordered on ${orderDate(order)}.`}
        />
      </div>
    </div>
  )
}

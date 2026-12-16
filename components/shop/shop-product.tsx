'use client'

import { useId, useState } from 'react'
import { useRouter } from 'next/navigation'
import { IconCheck, IconExternalLink, IconPlus, IconTruck } from '@tabler/icons-react'

import { Button } from '@/components/ui/button'
import { Field, FieldLabel } from '@/components/ui/field'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { GarmentGallery } from '@/components/garment/GarmentGallery'
import { ActionBar } from '@/components/patterns/action-bar'
import { ChipGroup } from '@/components/patterns/chip-group'
import { DetailList } from '@/components/patterns/detail-list'
import { FabricBagButton, FabricBagSheet } from '@/components/patterns/fabric-bag'
import { PageBreadcrumbs } from '@/components/patterns/page-breadcrumbs'
import { Panel, PanelRow, StepDot } from '@/components/patterns/panel'
import { PhotoLabel } from '@/components/patterns/photo-label'
import { ProductGrid } from '@/components/patterns/product-grid'
import { ProductAbout, ProductDetail } from '@/components/patterns/product-detail'
import { StatusMessage } from '@/components/patterns/status-message'
import { formatMoney, pricePerMeter, unitLabel } from '@/lib/fabric/pricing'
import type { AboutBlock } from '@/lib/shop/product'
import { getCategory, subLabel } from '@/lib/shop/taxonomy'
import type { ShopItem } from '@/lib/shop/types'

import { asListing } from './shop-card'
import { ShopCard } from './shop-card'
import { useShopBag } from './shop-page'

const baseOf = (src: string) => src.split('?')[0]

/** Few short choices sit in a row of chips; anything more is a dropdown */
const fitsInARow = (labels: string[]) => labels.length <= 5 && labels.every((l) => l.length <= 14)

/**
 * A product's own page, built like a pattern's: its photos on one side, everything about it on the other.
 * The photos swipe; choosing a colour turns to that colour's photo. The bag holds one exact thing,
 * so a product with variants is added in the one chosen here.
 */
export function ShopProduct({
  item,
  photos,
  about,
  facts,
  optionName,
  available,
  partial,
  more,
  initialVariant,
}: {
  item: ShopItem
  photos: string[]
  about: AboutBlock[]
  facts: { label: string; value: string }[]
  optionName?: string
  available: boolean
  partial: boolean
  more: ShopItem[]
  initialVariant?: number
}) {
  const router = useRouter()
  const { bag, bagOpen, setBagOpen, inBag, toggleBag } = useShopBag()
  const [picked, setPicked] = useState<number | undefined>(() => item.variants?.find((v) => v.id === initialVariant)?.id)
  const variant = item.variants?.find((v) => v.id === picked) ?? item.variants?.[0]
  const listing = asListing(item, variant)
  const has = inBag.has(listing.id)
  const choiceId = useId()

  const category = getCategory(item.category)
  const tag = item.condition === 'new' ? null : item.condition === 'deadstock' ? 'Deadstock' : 'Secondhand'
  // The chosen variant's own photo, when it has one
  const showPhoto = variant?.image ? photos.findIndex((p) => baseOf(p) === baseOf(variant.image!)) : -1

  const perMetre = pricePerMeter(listing)
  const price =
    perMetre !== null ? (
      <>
        {formatMoney(perMetre, listing.currency)}
        <span className="text-muted-foreground"> / m</span>
      </>
    ) : (
      <>
        {formatMoney(listing.unitPrice, listing.currency)}
        {item.priceUnit && <span className="text-muted-foreground"> {item.priceUnit}</span>}
      </>
    )

  const choices = item.variants?.map((v) => ({ value: String(v.id), label: v.label })) ?? []
  const choiceLabel = optionName ?? 'Choose one'

  const cta = (
    <div className="flex flex-col gap-2">
      {has ? (
        <>
          <Button size="lg" className="w-full" onClick={() => setBagOpen(true)}>
            <IconCheck data-icon="inline-start" />
            In your bag · View bag
          </Button>
          <Button variant="ghost" className="w-full" onClick={() => toggleBag(listing)}>
            Remove from bag
          </Button>
        </>
      ) : (
        <Button size="lg" className="w-full" disabled={!available} onClick={() => toggleBag(listing)}>
          {available && <IconPlus data-icon="inline-start" />}
          {available ? 'Add to bag' : 'Sold out at the shop'}
        </Button>
      )}
      <p className="text-center text-xs text-muted-foreground">
        {listing.unitMeters
          ? `Goes in as 1 m. Change the length in your bag, in steps of ${unitLabel(listing.unitMeters)}.`
          : `You pay ${item.sourceName} at their own checkout.`}
      </p>
    </div>
  )

  // The choice comes first, then the button it decides: chips when they fit in a row, otherwise a dropdown
  const choice = item.variants && variant && (
    <Field>
      <FieldLabel htmlFor={choiceId}>{choiceLabel}</FieldLabel>
      {fitsInARow(choices.map((c) => c.label)) ? (
        <ChipGroup label={choiceLabel} options={choices} value={[String(variant.id)]} onValueChange={(v) => setPicked(Number(v[0]))} />
      ) : (
        <Select items={choices} value={String(variant.id)} onValueChange={(v) => setPicked(Number(v))}>
          <SelectTrigger id={choiceId} className="w-full">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {choices.map((c) => (
              <SelectItem key={c.value} value={c.value}>{c.label}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      )}
    </Field>
  )
  // Up to three short facts in the row; the rest are in Details
  const short = facts.filter((f) => f.value.length <= 18 && !['Shop', 'Ships from', 'Category'].includes(f.label)).slice(0, 3)
  // Details lists what the row above and the shop panel don't already say
  const rest = facts.filter((f) => !short.includes(f) && !['Shop', 'Ships from'].includes(f.label))

  return (
    <>
      <ProductDetail
        breadcrumbs={
          <PageBreadcrumbs
            items={[
              { label: 'Shop', href: '/fabric' },
              // The subcategory says enough ("Linens"), and the name keeps its room on a phone
              ...(category ? [{ label: subLabel(category, item.sub), href: `/fabric?category=${category.id}&sub=${encodeURIComponent(item.sub)}` }] : []),
              { label: item.title },
            ]}
          />
        }
        aside={<FabricBagButton count={bag.length} onClick={() => setBagOpen(true)} />}
        photo={
          <GarmentGallery
            name={item.title}
            className="product-image aspect-product rounded-(--radius) md:aspect-auto md:h-full"
            sizes="(min-width: 768px) 50vw, 100vw"
            priority
            photoSrc={photos[0] ?? null}
            photos={photos}
            show={showPhoto >= 0 ? showPhoto : undefined}
          >
            {tag && <PhotoLabel className="absolute top-3 left-3">{tag}</PhotoLabel>}
          </GarmentGallery>
        }
        header={{ kicker: <p className="eyebrow text-muted-foreground">{item.sourceName}</p>, title: item.title, price }}
        facts={short}
        about={
          (about.length > 0 || rest.length > 0) && (
            <>
              {about.length > 0 && (
                <ProductAbout title="About it">
                  {about.map((block, i) =>
                    block.kind === 'p' ? (
                      <p key={i}>{block.text}</p>
                    ) : (
                      <ul key={i} className="flex list-disc flex-col gap-1 pl-5">
                        {block.items.map((li, j) => (
                          <li key={j}>{li}</li>
                        ))}
                      </ul>
                    ),
                  )}
                </ProductAbout>
              )}
              {/* The rest of the shop's facts, in the same container */}
              {rest.length > 0 && (
                <section className="flex flex-col gap-2">
                  <h2 className="title-sm">Details</h2>
                  <DetailList items={rest} />
                </section>
              )}
            </>
          )
        }
        buy={
          <>
            {choice}
            <div className="hidden md:block">{cta}</div>
          </>
        }
        more={
          more.length > 0 && (
            <ProductGrid label={`More ${category ? subLabel(category, item.sub).toLowerCase() : 'like this'}`}>
              <div className="tiles">
                {more.map((m) => (
                  <ShopCard key={m.id} item={m} filters={{}} inBag={(id) => inBag.has(id)} onToggleBag={toggleBag} />
                ))}
              </div>
            </ProductGrid>
          )
        }
      >
        {partial && (
          <StatusMessage
            status="info"
            title={`${item.sourceName} didn’t answer just now`}
            action={<Button size="sm" variant="outline" onClick={() => router.refresh()}>Try again</Button>}
          >
            So this is the shop’s copy from this morning: one photo and no description. Prices may have changed.
          </StatusMessage>
        )}

        {/* The shop it comes from: its page, and who sends it */}
        <Panel glass label={`From ${item.sourceName}`}>
          <PanelRow
            href={item.url}
            external
            leading={<StepDot state="upcoming"><IconExternalLink className="size-3.5" /></StepDot>}
            title={`See it at ${item.sourceName}`}
            detail="Their own page, in a new tab"
          />
          <PanelRow
            leading={<StepDot state="upcoming"><IconTruck className="size-3.5" /></StepDot>}
            title={`Ships from ${facts.find((f) => f.label === 'Ships from')?.value ?? item.shipsFrom}`}
            detail={`Delivery and returns are ${item.sourceName}’s`}
          />
        </Panel>

        {/* Phones: the main action stays reachable, just above the tab bar */}
        <ActionBar>{cta}</ActionBar>
      </ProductDetail>

      <FabricBagSheet items={bag} open={bagOpen} onOpenChange={setBagOpen} />
    </>
  )
}

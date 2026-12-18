'use client'

import { LabelWithTip } from '@/components/patterns/info-tip'
import { useId, useState } from 'react'
import { useRouter } from 'next/navigation'
import { IconCheck, IconChevronRight, IconExternalLink, IconPlus, IconTruck } from '@tabler/icons-react'

import { Button } from '@/components/ui/button'
import { Field, FieldLabel } from '@/components/ui/field'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { GarmentGallery } from '@/components/garment/GarmentGallery'
import { ChipGroup } from '@/components/patterns/chip-group'
import { PageBreadcrumbs } from '@/components/patterns/page-breadcrumbs'
import { Panel, PanelRow, StepDot } from '@/components/patterns/panel'
import { PhotoLabel } from '@/components/patterns/photo-label'
import { ProductGrid } from '@/components/patterns/product-grid'
import { ProductDetail } from '@/components/patterns/product-detail'
import { Byline } from '@/components/patterns/creator-avatar'
import { shopLogo } from '@/lib/shop/logos'
import { ReadMore } from '@/components/patterns/read-more'
import { StatusMessage } from '@/components/patterns/status-message'
import { formatMoney, pricePerMeter, unitLabel } from '@/lib/fabric/pricing'
import type { AboutBlock } from '@/lib/shop/product'
import { getCategory, subLabel } from '@/lib/shop/taxonomy'
import type { ShopItem } from '@/lib/shop/types'

import { asListing } from './shop-card'
import { ShopCard } from './shop-card'
import { useShopBag } from './shop-page'
import { launchFly } from './wizard-fly'
import { GetWizardLayout, chooseFor, firstOpen, stepName, useGetList } from './get-wizard'
import { getGarmentById } from '@/lib/data'
import { REVIEW, getStepHref } from '@/lib/shopping-list'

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
  wizard,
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
  /** Opened inside the wizard for a pattern: the wizard's bar on top, and the button chooses this for that thing */
  wizard?: { garmentId: string; item: string }
}) {
  const router = useRouter()
  const { list, setList } = useGetList(wizard?.garmentId)
  const inWizard = wizard && list?.items.includes(wizard.item) ? { ...wizard, list, garment: getGarmentById(wizard.garmentId) } : null
  const { setBagOpen, inBag, toggleBag } = useShopBag()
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

  // In the wizard: one button, the same every time. It chooses this (in place of anything chosen before) and goes on
  const wizardCta = inWizard && (
    <div className="flex flex-col gap-2">
      <Button
        size="lg"
        className="w-full"
        disabled={!available}
        onClick={() => {
          const updated = chooseFor(inWizard.list, inWizard.item, listing)
          // The product's photo flies into the thing's row in the panel and lands; then on to the first thing still open
          // (with everything chosen, back to this thing's step, where Next goes to the checkout)
          const open = firstOpen(updated)
          const next = getStepHref(inWizard.garmentId, open === REVIEW ? inWizard.item : open)
          router.prefetch(next)
          const flight = launchFly(inWizard.item, document.querySelector('.product-detail-layout img'))
          setList(updated)
          flight.then(() => router.push(next))
        }}
      >
        {available ? 'Choose this and go on' : 'Sold out at the shop'}
        {available && <IconChevronRight data-icon="inline-end" />}
      </Button>
      <p className="text-center text-xs text-muted-foreground">
        {inWizard.list.picks?.[inWizard.item] === listing.id ? 'This is your choice. ' : ''}It goes in your bag. You pay {item.sourceName} after the pattern.
      </p>
    </div>
  )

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
      <FieldLabel htmlFor={choiceId}>
        <LabelWithTip tip={`The ${choiceLabel.toLowerCase()} you get. The photo and the price follow your choice.`}>{choiceLabel}</LabelWithTip>
      </FieldLabel>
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
  // The shop and where it ships from are in the shop's own panel. Up to three short facts you decide by sit in the
  // buy box (fibre, width…); the rest are listed under About
  const own = facts.filter((f) => !['Shop', 'Ships from'].includes(f.label))
  const summary = own.filter((f) => f.label !== 'Category' && f.value.length <= 18).slice(0, 3)
  const details = own.filter((f) => !summary.includes(f))
  // The shop's own words, as one run of text for the two-line preview
  const preview = about.map((b) => (b.kind === 'p' ? b.text : b.items.join('. '))).join(' ')

  const page = (
    <>
      <ProductDetail
        breadcrumbs={
          inWizard ? (
            // In the wizard: back up to the pattern and to all of this kind; the panel beside it says the rest
            <PageBreadcrumbs
              items={[
                { label: inWizard.garment.name, href: `/garment/${inWizard.garmentId}` },
                { label: stepName(inWizard.garmentId, inWizard.item), href: getStepHref(inWizard.garmentId, inWizard.item) },
                { label: item.title },
              ]}
            />
          ) : (
            <PageBreadcrumbs
              items={[
                { label: 'Supplies', href: '/fabric' },
                // The subcategory says enough ("Linens"), and the name keeps its room on a phone
                ...(category ? [{ label: subLabel(category, item.sub), href: `/fabric?category=${category.id}&sub=${encodeURIComponent(item.sub)}` }] : []),
                { label: item.title },
              ]}
            />
          )
        }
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
        header={{ kicker: <Byline name={item.sourceName} image={shopLogo(item.sourceId)} />, title: item.title, price }}
        summary={summary}
        details={details}
        about={
          about.length > 0 && (
            <ReadMore preview={preview}>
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
            </ReadMore>
          )
        }
        buy={choice}
        action={wizardCta || cta}
        more={
          // In the wizard, only this thing: nothing else to wander off to
          !inWizard &&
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

      </ProductDetail>

    </>
  )
  // In the wizard the panel stays beside the product, as on the step it came from
  return inWizard ? (
    <GetWizardLayout
      wizard={{
        garment: inWizard.garment,
        list: inWizard.list,
        step: inWizard.item,
        back: { href: getStepHref(inWizard.garmentId, inWizard.item), label: `Back to all ${stepName(inWizard.garmentId, inWizard.item).toLowerCase()}` },
      }}
    >
      {page}
    </GetWizardLayout>
  ) : (
    page
  )
}

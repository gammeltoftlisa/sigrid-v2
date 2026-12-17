'use client'

import { useEffect, useState } from 'react'
import { Autocomplete } from '@base-ui/react/autocomplete'

import { CountryFlag } from '@/components/patterns/country-flag'
import { LabelWithTip } from '@/components/patterns/info-tip'
import { Field, FieldError, FieldLabel } from '@/components/ui/field'
import type { AddressSuggestion } from '@/lib/checkout'
import { Input } from '@/components/ui/input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'

export interface DeliveryAddress {
  name: string
  line1: string
  postcode: string
  city: string
  country: string
}

export const countries = [
  { value: 'SE', label: 'Sweden' },
  { value: 'DK', label: 'Denmark' },
  { value: 'NO', label: 'Norway' },
  { value: 'FI', label: 'Finland' },
  { value: 'DE', label: 'Germany' },
  { value: 'NL', label: 'Netherlands' },
  { value: 'GB', label: 'United Kingdom' },
]

export type AddressErrors = Partial<Record<keyof DeliveryAddress, string>>

const postcodes: Record<string, { re: RegExp; example: string }> = {
  SE: { re: /^\d{3}\s?\d{2}$/, example: '113 51' },
  DK: { re: /^\d{4}$/, example: '2100' },
  NO: { re: /^\d{4}$/, example: '0150' },
  FI: { re: /^\d{5}$/, example: '00100' },
  DE: { re: /^\d{5}$/, example: '10115' },
  NL: { re: /^\d{4}\s?[a-z]{2}$/i, example: '1011 AB' },
  GB: { re: /^[a-z]{1,2}\d[a-z\d]?\s?\d[a-z]{2}$/i, example: 'SW1A 1AA' },
}

/** What's missing or doesn't look right in an address, field by field; empty when it's ready to send to */
export function checkAddress(a: DeliveryAddress): AddressErrors {
  const errors: AddressErrors = {}
  if (!a.name.trim()) errors.name = 'Add the name for the parcel.'
  if (!a.line1.trim()) errors.line1 = 'Add the street and number.'
  else if (!/\d/.test(a.line1)) errors.line1 = 'Add the house number too.'
  const pc = postcodes[a.country]
  if (!a.postcode.trim()) errors.postcode = 'Add the postcode.'
  else if (pc && !pc.re.test(a.postcode.trim())) errors.postcode = `That doesn’t look like a postcode here, such as ${pc.example}.`
  if (!a.city.trim()) errors.city = 'Add the city.'
  return errors
}

/** Addresses that match the street typed, from /api/address, a pause after the last letter */
function useSuggestions(q: string, country: string) {
  const [found, setFound] = useState<{ q: string; list: AddressSuggestion[] }>({ q: '', list: [] })
  useEffect(() => {
    if (q.trim().length < 3) return
    const ctrl = new AbortController()
    const wait = setTimeout(() => {
      fetch(`/api/address?${new URLSearchParams({ q, country })}`, { signal: ctrl.signal })
        .then((r) => (r.ok ? r.json() : { suggestions: [] }))
        .then((d: { suggestions: AddressSuggestion[] }) => setFound({ q, list: d.suggestions }))
        .catch(() => {})
    }, 250)
    return () => {
      clearTimeout(wait)
      ctrl.abort()
    }
  }, [q, country])
  return q.trim().length >= 3 && found.q === q ? found.list : []
}

/**
 * Where a parcel goes: only on a checkout with something to send (a pattern is a PDF). Typing the street brings up
 * matching addresses; picking one fills in the rest. Every field explains itself in its (i); only a problem sits
 * under a field, once Pay has been pressed. With the browser's own autofill names, so a saved address fills in too.
 */
export function CheckoutDelivery({
  value,
  onChange,
  errors = {},
}: {
  value: DeliveryAddress
  onChange: (next: DeliveryAddress) => void
  errors?: AddressErrors
}) {
  const set = (key: keyof DeliveryAddress) => (e: React.ChangeEvent<HTMLInputElement>) => onChange({ ...value, [key]: e.target.value })
  const suggestions = useSuggestions(value.line1, value.country)
  const field = (key: keyof DeliveryAddress) => ({
    'aria-invalid': !!errors[key] || undefined,
    'aria-describedby': errors[key] ? `ship-${key}-error` : undefined,
  })
  const problem = (key: keyof DeliveryAddress) => errors[key] && <FieldError id={`ship-${key}-error`}>{errors[key]}</FieldError>

  return (
    <div className="flex flex-col gap-4">
      <Field data-invalid={!!errors.name || undefined}>
        <FieldLabel htmlFor="ship-name">
          <LabelWithTip tip="The name the shops write on the parcel.">Full name</LabelWithTip>
        </FieldLabel>
        <Input id="ship-name" autoComplete="shipping name" value={value.name} onChange={set('name')} {...field('name')} />
        {problem('name')}
      </Field>
      <Field data-invalid={!!errors.line1 || undefined}>
        <FieldLabel htmlFor="ship-line1">
          <LabelWithTip tip="Street and house number. Start typing and pick your address to fill in the rest.">Address</LabelWithTip>
        </FieldLabel>
        <Autocomplete.Root
          items={suggestions}
          mode="none"
          value={value.line1}
          onValueChange={(v, details) => {
            // Picking a suggestion fills the whole address in; anything else is typing
            if (details.reason !== 'item-press') onChange({ ...value, line1: v })
          }}
        >
          <Autocomplete.Input
            id="ship-line1"
            autoComplete="shipping street-address"
            render={<Input />}
            placeholder="Sveavägen 12"
            {...field('line1')}
          />
          <Autocomplete.Portal>
            <Autocomplete.Positioner sideOffset={6} className="isolate z-50">
              <Autocomplete.Popup className="glass-menu w-(--anchor-width) overflow-hidden rounded-(--card-radius) p-1 empty:hidden">
                <Autocomplete.List>
                  {(s: AddressSuggestion) => (
                    <Autocomplete.Item
                      key={s.id}
                      value={s}
                      onClick={() => onChange({ ...value, line1: s.line1, postcode: s.postcode, city: s.city, country: s.country })}
                      className="flex cursor-default flex-col gap-1 rounded-full px-3 py-1.5 text-sm outline-hidden select-none data-highlighted:inset-shadow-film"
                    >
                      <span className="truncate">{s.line1}</span>
                      <span className="truncate text-xs text-muted-foreground">
                        {s.postcode} {s.city}
                      </span>
                    </Autocomplete.Item>
                  )}
                </Autocomplete.List>
              </Autocomplete.Popup>
            </Autocomplete.Positioner>
          </Autocomplete.Portal>
        </Autocomplete.Root>
        {problem('line1')}
      </Field>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field data-invalid={!!errors.postcode || undefined}>
          <FieldLabel htmlFor="ship-postcode">
            <LabelWithTip tip="The postcode of the address, as the post office writes it.">Postcode</LabelWithTip>
          </FieldLabel>
          <Input id="ship-postcode" autoComplete="shipping postal-code" value={value.postcode} onChange={set('postcode')} {...field('postcode')} />
          {problem('postcode')}
        </Field>
        <Field data-invalid={!!errors.city || undefined}>
          <FieldLabel htmlFor="ship-city">
            <LabelWithTip tip="The town or city the parcel goes to.">City</LabelWithTip>
          </FieldLabel>
          <Input id="ship-city" autoComplete="shipping address-level2" value={value.city} onChange={set('city')} {...field('city')} />
          {problem('city')}
        </Field>
      </div>
      <CountryField value={value.country} onChange={(country) => onChange({ ...value, country })} />
    </div>
  )
}

/** A saved address as plain lines, to check at a glance; Change opens the fields again */
export function AddressLines({ value }: { value: DeliveryAddress }) {
  return (
    <address className="flex flex-col gap-1 text-sm not-italic">
      <span>{value.name}</span>
      <span className="text-muted-foreground">{value.line1}</span>
      <span className="text-muted-foreground">
        {value.postcode} {value.city}
      </span>
      <span className="flex items-center gap-2 text-muted-foreground">
        <CountryFlag code={value.country} />
        {countries.find((c) => c.value === value.country)?.label ?? value.country}
      </span>
    </address>
  )
}

/**
 * The country, in Sigrid's own dropdown with a round flag for each: where the parcel goes, or with a pattern alone,
 * where you buy from. VAT follows it.
 */
export function CountryField({
  value,
  onChange,
  tip = 'The shops send to these countries. VAT follows the country the parcel goes to.',
}: {
  value: string
  onChange: (country: string) => void
  tip?: string
}) {
  return (
    <Field>
      <FieldLabel>
        <LabelWithTip tip={tip}>
          <span id="ship-country">Country</span>
        </LabelWithTip>
      </FieldLabel>
      <Select items={countries} value={value} onValueChange={(v) => v && onChange(v as string)}>
        <SelectTrigger aria-labelledby="ship-country" className="w-full">
          <SelectValue placeholder="Choose a country">
            {(v: string) => (
              <span className="flex items-center gap-2">
                <CountryFlag code={v} />
                {countries.find((c) => c.value === v)?.label}
              </span>
            )}
          </SelectValue>
        </SelectTrigger>
        <SelectContent>
          {countries.map((c) => (
            <SelectItem key={c.value} value={c.value}>
              <CountryFlag code={c.value} />
              {c.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </Field>
  )
}

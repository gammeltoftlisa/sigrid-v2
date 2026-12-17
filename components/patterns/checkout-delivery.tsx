'use client'

import { Field, FieldLabel } from '@/components/ui/field'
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

/**
 * Where a parcel goes: only on a checkout with something to send (a pattern is a PDF). Name, street, postcode and
 * city side by side, country. With the browser's own autofill names, so a saved address fills it in one go.
 */
export function CheckoutDelivery({ value, onChange }: { value: DeliveryAddress; onChange: (next: DeliveryAddress) => void }) {
  const set = (key: keyof DeliveryAddress) => (e: React.ChangeEvent<HTMLInputElement>) => onChange({ ...value, [key]: e.target.value })
  return (
    <div className="flex flex-col gap-4">
      <Field>
        <FieldLabel htmlFor="ship-name">Full name</FieldLabel>
        <Input id="ship-name" autoComplete="shipping name" value={value.name} onChange={set('name')} />
      </Field>
      <Field>
        <FieldLabel htmlFor="ship-line1">Address</FieldLabel>
        <Input id="ship-line1" autoComplete="shipping street-address" value={value.line1} onChange={set('line1')} />
      </Field>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field>
          <FieldLabel htmlFor="ship-postcode">Postcode</FieldLabel>
          <Input id="ship-postcode" autoComplete="shipping postal-code" inputMode="numeric" value={value.postcode} onChange={set('postcode')} />
        </Field>
        <Field>
          <FieldLabel htmlFor="ship-city">City</FieldLabel>
          <Input id="ship-city" autoComplete="shipping address-level2" value={value.city} onChange={set('city')} />
        </Field>
      </div>
      <Field>
        <FieldLabel>
          <span id="ship-country">Country</span>
        </FieldLabel>
        <Select items={countries} value={value.country} onValueChange={(v) => v && onChange({ ...value, country: v as string })}>
          <SelectTrigger aria-labelledby="ship-country" className="w-full">
            <SelectValue placeholder="Choose a country" />
          </SelectTrigger>
          <SelectContent>
            {countries.map((c) => (
              <SelectItem key={c.value} value={c.value}>
                {c.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </Field>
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
        {value.postcode} {value.city}, {countries.find((c) => c.value === value.country)?.label ?? value.country}
      </span>
    </address>
  )
}

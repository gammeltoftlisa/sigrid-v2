'use client'

import { TEST_CHECKOUT } from '@/lib/orders'
import { createContext, useContext, useEffect, useMemo, useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { cn } from 'cn'
import { useTheme } from 'next-themes'
import { type StripeCheckoutPaymentElementOptions, loadStripe, type Appearance } from '@stripe/stripe-js'
import { CheckoutElementsProvider, PaymentElement, useCheckoutElements } from '@stripe/react-stripe-js/checkout'
import { IconBrandStripe, IconLock } from '@tabler/icons-react'
import { toast } from 'sonner'

import { StatusMessage } from '@/components/patterns/status-message'
import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import { Skeleton } from '@/components/ui/skeleton'
import { Spinner } from '@/components/ui/spinner'
import { formatMoney } from '@/lib/fabric/pricing'
import type { DeliveryAddress as Address } from '@/components/patterns/checkout-delivery'

// Loaded once, and only on the checkout page
// in English, like the rest of Sigrid
const stripePromise = process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY
  ? loadStripe(process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY, { locale: 'en' })
  : null

/** A design token as a colour Stripe understands. Its fields live in a frame that can't read our CSS. */
function tokenColor(name: string) {
  const probe = document.createElement('span')
  probe.style.color = `var(${name})`
  document.body.appendChild(probe)
  const color = getComputedStyle(probe).color
  probe.remove()
  return color
}

/** Stripe's card fields drawn like Sigrid's own: fully rounded, one 1px stroke, a crisp ink edge while typing */
/**
 * Stripe's card fields drawn exactly like Sigrid's own `Input`: 40px, fully rounded, the control fill and the one
 * 1px stroke, the stroke's grey on hover, an ink edge while typing, a red edge with a problem, the
 * label 13px regular 8px above. Its card logos and icons stay Stripe's. No box round the method: just the fields.
 */
function appearance(): Appearance {
  const text = tokenColor('--app-text')
  const soft = tokenColor('--app-text-soft')
  const line = tokenColor('--input')
  const danger = tokenColor('--destructive')
  const fill = tokenColor('--control')
  const hover = tokenColor('--control-hover')
  return {
    theme: 'flat',
    variables: {
      fontFamily: '"Be Vietnam Pro", ui-sans-serif, sans-serif',
      fontSizeBase: '15px',
      fontLineHeight: '20px',
      fontWeightNormal: '400',
      fontWeightMedium: '500',
      fontWeightBold: '500',
      colorPrimary: text,
      colorText: text,
      colorTextSecondary: soft,
      colorTextPlaceholder: soft,
      colorIcon: soft,
      colorDanger: danger,
      colorBackground: fill,
      borderRadius: '999px',
      spacingUnit: '4px',
      gridRowSpacing: '16px',
      gridColumnSpacing: '16px',
      // Typing is the ink edge alone, as on every field: no ring that the frame would cut at the sides
      focusBoxShadow: 'none',
      focusOutline: 'none',
    },
    rules: {
      '.Label': { fontSize: '13px', fontWeight: '400', color: soft, marginBottom: '8px' },
      '.Input': {
        border: `1px solid ${line}`,
        borderRadius: '999px',
        boxShadow: 'none',
        padding: '11px 16px',
        backgroundColor: fill,
        transition: 'background-color 0.2s, border-color 0.2s, box-shadow 0.2s',
      },
      '.Input:hover': { backgroundColor: hover },
      '.Input:focus': { border: `1px solid ${text}`, backgroundColor: fill },
      '.Input--invalid': { border: `1px solid ${danger}`, boxShadow: 'none' },
      '.Input::placeholder': { color: soft },
      '.Error': { fontSize: '13px', marginTop: '8px' },
      // No box round the method: the fields sit straight in the Payment panel
      '.AccordionItem': { border: 'none', boxShadow: 'none', backgroundColor: 'transparent', padding: '0' },
      '.AccordionItem--selected': { border: 'none', boxShadow: 'none', backgroundColor: 'transparent' },
      '.AccordionItem:hover': { color: text },
      '.RadioIcon': { width: '18px' },
      '.RadioIconOuter': { stroke: line },
      '.RadioIconInner': { fill: text },
    },
  }
}

const fonts = [{ cssSrc: 'https://fonts.googleapis.com/css2?family=Be+Vietnam+Pro:wght@400;500&display=swap' }]

type Session = { sessionId: string; orderId: string; clientSecret: string; email?: string; total: number }

/** What the page asks Stripe to be paid for: which pattern, which products and how many, each shop's delivery */
export type CheckoutRequest = {
  garmentIds: string[]
  items: { sourceId: string; handle: string; variantId?: number; units: number }[]
  shipping: Record<string, string>
}
type Pay = {
  request: CheckoutRequest
  /**
   * What's still missing on the page (the address), in words, or null when nothing is. With `show`, the page also
   * marks the fields that need a look.
   */
  check: (show: boolean) => string | null
  address?: Address
  /** The buyer's country: for the card, and VAT */
  country: string
  session: Session | null
  failed: string | null
  retry: () => void
  onPaid: (sessionId: string, orderId: string) => void
}
const PayContext = createContext<Pay | null>(null)
const usePay = () => {
  const pay = useContext(PayContext)
  if (!pay) throw new Error('Inside CheckoutPayment only')
  return pay
}

/**
 * Paying for a pattern, on Sigrid's own page, in two places that work as one: the card fields with the rest of what
 * you fill in (`PaymentFields`), and Pay with the total (`PayAction`). Stripe's fields sit inside the page, so the
 * card goes straight to Stripe and never reaches Sigrid. Starts the checkout on the server, which looks up the price
 * and refuses a pattern you already own.
 */
export function CheckoutPayment({
  request,
  check,
  address,
  country,
  onPaid,
  onOwned,
  children,
}: {
  request: CheckoutRequest
  check: (show: boolean) => string | null
  country: string
  address?: Address
  onPaid: (sessionId: string, orderId: string) => void
  /** A pattern in the order is yours already (bought elsewhere): the page takes it out */
  onOwned?: (garmentId: string) => void
  children: React.ReactNode
}) {
  const router = useRouter()
  const { resolvedTheme } = useTheme()
  const [session, setSession] = useState<Session | null>(null)
  const [failed, setFailed] = useState<string | null>(null)
  const [attempt, setAttempt] = useState(0)
  // A new order (another delivery, a thing taken out) is a new checkout; the same one within the hour is reused
  const body = JSON.stringify(request)

  useEffect(() => {
    let live = true
    const wait = setTimeout(() => {
      fetch('/api/checkout', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body })
        .then(async (res) => {
          const answer = (await res.json().catch(() => ({}))) as Partial<Session> & { error?: string; missing?: string }
          // Bought in another tab or on another device, or a payment for it is still clearing
          const owned = (answer as { garmentId?: string }).garmentId
          if (res.status === 409 && owned) {
            toast.info(
              answer.error?.includes('processed')
                ? 'Your payment for a pattern here is still being processed, so it’s left out and you can’t be charged twice.'
                : 'One of these patterns is yours already, so it’s been taken out.',
              { duration: 10_000 },
            )
            if (onOwned) return onOwned(owned)
            return router.replace(`/garment/${owned}`)
          }
          if (res.status === 410)
            throw new Error(`${answer.missing ?? 'Something in your order'} isn’t available any more. Take it out of your bag to pay for the rest.`)
          if (!res.ok) throw new Error('The payment form didn’t load. Nothing was charged. This is usually a connection problem.')
          if (live) setSession(answer as Session)
        })
        .catch((e: Error) => live && setFailed(e.message))
    }, 300)
    return () => {
      live = false
      clearTimeout(wait)
    }
  }, [body, onOwned, router, attempt])

  // Read once the theme is known, so the fields match light or dark
  const options = useMemo(
    () =>
      session && resolvedTheme
        ? { clientSecret: session.clientSecret, elementsOptions: { appearance: appearance(), fonts, loader: 'never' as const } }
        : null,
    [session, resolvedTheme],
  )
  const pay: Pay = {
    request,
    check,
    address,
    country,
    session: options ? session : null,
    failed: failed ?? (stripePromise ? null : 'Payments aren’t set up here.'),
    retry: () => {
      setFailed(null)
      setAttempt((n) => n + 1)
    },
    onPaid,
  }
  return (
    <PayContext.Provider value={pay}>
      {options && stripePromise ? (
        // A new checkout or theme redraws Stripe's fields
        <CheckoutElementsProvider key={`${session?.sessionId}-${resolvedTheme}`} stripe={stripePromise} options={options}>
          {children}
        </CheckoutElementsProvider>
      ) : (
        children
      )}
    </PayContext.Provider>
  )
}

export function SecureMark() {
  return (
    // Who takes the payment, said once: the card goes to Stripe, never to Sigrid
    <span className="flex items-center gap-1 text-muted-foreground">
      <IconLock aria-hidden className="size-3.5" />
      Secured by
      <span className="flex items-center gap-0.5 font-medium text-foreground">
        <IconBrandStripe aria-hidden className="size-4" />
        Stripe
      </span>
    </span>
  )
}

function FieldsSkeleton() {
  return (
    <div className="flex flex-col gap-4" aria-busy aria-label="Loading the payment form">
      <Skeleton className="h-14 rounded-(--card-radius)" />
      <Skeleton className="h-10 rounded-full" />
      <div className="grid grid-cols-2 gap-3">
        <Skeleton className="h-10 rounded-full" />
        <Skeleton className="h-10 rounded-full" />
      </div>
    </div>
  )
}

/** How you pay: card first, one method open at a time. Goes in the Payment panel, above Pay */
export function PaymentFields() {
  const { session, failed, retry } = usePay()
  return (
    <>
      {failed ? (
        <StatusMessage
          status="error"
          title="Paying can’t start yet"
          action={
            <Button size="sm" variant="outline" onClick={retry}>
              Try again
            </Button>
          }
        >
          {failed}
        </StatusMessage>
      ) : session ? (
        <LiveFields />
      ) : (
        <FieldsSkeleton />
      )}
    </>
  )
}

function LiveFields() {
  const state = useCheckoutElements()
  if (state.type === 'loading') return <FieldsSkeleton />
  if (state.type === 'error') {
    return (
      <StatusMessage status="error" title="The payment form didn’t load">
        Nothing was charged. Reload the page to try again.
      </StatusMessage>
    )
  }
  return <PaymentElement options={elementOptions} />
}

/**
 * Which methods show is set by paymentMethodSetup in lib/stripe.ts. Stripe asks for no address of its own: the
 * country (and the delivery address, when there is one) come from Sigrid's own fields and go with the payment.
 */
const elementOptions: StripeCheckoutPaymentElementOptions = {
  // Tabs: with only a card there's no header at all, just the fields; Apple Pay and Google Pay become tabs beside it
  layout: { type: 'tabs' },
  paymentMethodOrder: ['card', 'apple_pay', 'google_pay'],
  wallets: { applePay: 'auto', googlePay: 'auto' },
  fields: { billingDetails: { address: 'never' } },
}

/**
 * Stripe's real fields, for Storybook only: a test checkout's secret and the publishable test key, so the fields
 * can be seen and checked without a login. Never used in the app.
 */
export function PaymentFieldsPreview({ clientSecret, publishableKey }: { clientSecret: string; publishableKey: string }) {
  const { resolvedTheme } = useTheme()
  const stripe = useMemo(() => loadStripe(publishableKey, { locale: 'en' }), [publishableKey])
  // Storybook sets the theme after its stories first draw, so the colours are read a frame later
  const [ready, setReady] = useState(false)
  useEffect(() => {
    const frame = requestAnimationFrame(() => setReady(true))
    return () => cancelAnimationFrame(frame)
  }, [])
  const options = useMemo(
    () => (ready ? { clientSecret, elementsOptions: { appearance: appearance(), fonts, loader: 'never' as const } } : null),
    // The theme is read inside appearance()
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [clientSecret, ready, resolvedTheme],
  )
  if (!options) return <FieldsSkeleton />
  return (
    <CheckoutElementsProvider key={resolvedTheme} stripe={stripe} options={options}>
      <LiveFields />
    </CheckoutElementsProvider>
  )
}

/** Under the summary: the right-to-cancel waiver, then Pay with the total, and why it can't be pressed yet */
export function PayAction() {
  const { session, failed } = usePay()
  if (session && !failed) return <LivePay />
  return <PayShell />
}

const link = 'underline underline-offset-4'

/** The one agreement, always a checkbox so it reads the same on every order: the terms */
function Agreement({ agreed, onChange, invalid }: { agreed: boolean; onChange?: (v: boolean) => void; invalid?: boolean }) {
  return (
    <label className="flex items-center gap-3 text-xs text-muted-foreground">
      <Checkbox checked={agreed} onCheckedChange={onChange} disabled={!onChange} aria-invalid={invalid || undefined} />
      <span>
        I agree to the{' '}
        <Link href="/legal/terms" target="_blank" rel="noopener" className={link}>
          terms
        </Link>
        .
      </span>
    </label>
  )
}

function PayButton({ label, blocked, paying, onClick }: { label: string; blocked: boolean; paying?: boolean; onClick?: () => void }) {
  return (
    // Looks unavailable until everything is in, but can still be pressed, to say what's missing
    <Button
      size="lg"
      className={cn('w-full', blocked && 'opacity-50')}
      aria-disabled={blocked || undefined}
      disabled={!onClick || paying}
      onClick={onClick}
    >
      {paying ? <Spinner data-icon="inline-start" /> : <IconLock data-icon="inline-start" />}
      {paying ? 'Paying…' : label}
    </Button>
  )
}

function PayShell() {
  const { session } = usePay()
  return (
    <div className="flex flex-col gap-4">
      <Agreement agreed={false} />
      <PayButton label={session ? `Pay ${formatMoney(session.total, 'EUR')}` : 'Pay'} blocked />
    </div>
  )
}

function LivePay() {
  const { request, check, address, country, session, onPaid } = usePay()
  const state = useCheckoutElements()
  const withPattern = request.garmentIds.length > 0
  const [agreed, setAgreed] = useState(false)
  const [paying, setPaying] = useState(false)
  const [error, setError] = useState<string | null>(null)
  // Said only after Pay is pressed with something missing, and gone as soon as it's put right
  const [tried, setTried] = useState(false)
  if (state.type !== 'success' || !session) return <PayShell />
  const { checkout } = state
  const { sessionId, orderId, total } = session

  const missing = check(false) ?? (!checkout.canConfirm && !TEST_CHECKOUT ? 'Fill in your card details above.' : !agreed ? 'Tick the box to agree to the terms.' : null)

  const pay = async () => {
    setTried(true)
    // The address shows what's wrong under each field
    if (check(true) || (!checkout.canConfirm && !TEST_CHECKOUT) || !agreed) return
    setPaying(true)
    setError(null)
    try {
      // The address goes on the order before Stripe takes the payment, so it's kept with it
      const res = await fetch('/api/checkout', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        // The terms say a pattern can't be returned once it's open, so agreeing to them is the waiver for it
        body: JSON.stringify({ sessionId, orderId, address, ...(withPattern ? { acceptWithdrawalWaiver: true } : {}) }),
      })
      if (!res.ok) throw new Error('order')
    } catch {
      setPaying(false)
      setError('We couldn’t reach Sigrid, so nothing was charged. Check your connection, then press Pay again.')
      return
    }
    // Stripe asks for no address of its own, so it gets the one given here (or just the country, for a pattern alone)
    const billingAddress = address
      ? { name: address.name, address: { line1: address.line1, postal_code: address.postcode, city: address.city, country: address.country } }
      : { address: { country } }
    // TEST CHECKOUT (dev): Sigrid marks it paid itself; Stripe charges nothing
    if (TEST_CHECKOUT) {
      const res = await fetch('/api/dev/test-pay', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ orderId }) }).catch(() => null)
      if (!res?.ok) {
        setPaying(false)
        setError('The test payment didn’t go through. Nothing was charged.')
        return
      }
      return onPaid(sessionId, orderId)
    }
    const result = await checkout.confirm({ redirect: 'if_required', billingAddress })
    if (result.type === 'error') {
      setPaying(false)
      setError(result.error.message)
      return
    }
    onPaid(sessionId, orderId)
  }

  return (
    <div className="flex flex-col gap-4">
      <Agreement agreed={agreed} onChange={setAgreed} invalid={tried && !agreed} />
      {error && (
        <StatusMessage status="error" title="The payment didn’t go through">
          {error}
        </StatusMessage>
      )}
      <div className="flex flex-col gap-2">
        <PayButton label={`Pay ${formatMoney(total, 'EUR')}`} blocked={!!missing} paying={paying} onClick={pay} />
        {tried && missing && (
          <p role="alert" className="text-center text-xs text-destructive">
            {missing}
          </p>
        )}
      </div>
    </div>
  )
}

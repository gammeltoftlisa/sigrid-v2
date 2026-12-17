'use client'

import { createContext, useContext, useEffect, useMemo, useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useTheme } from 'next-themes'
import { loadStripe, type Appearance } from '@stripe/stripe-js'
import { CheckoutElementsProvider, PaymentElement, useCheckoutElements } from '@stripe/react-stripe-js/checkout'
import { IconLock, IconShieldLock } from '@tabler/icons-react'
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
function appearance(): Appearance {
  const text = tokenColor('--app-text')
  const soft = tokenColor('--app-text-soft')
  const stroke = tokenColor('--stroke')
  const danger = tokenColor('--destructive')
  const fill = tokenColor('--app-panel')
  const chosenLine = tokenColor('--chosen-line')
  return {
    theme: 'flat',
    variables: {
      fontFamily: '"Be Vietnam Pro", ui-sans-serif, sans-serif',
      fontSizeBase: '15px',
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
      borderRadius: '12px',
      spacingUnit: '4px',
      gridRowSpacing: '16px',
      gridColumnSpacing: '12px',
      focusBoxShadow: 'none',
      focusOutline: 'none',
    },
    rules: {
      '.Label': { fontSize: '13px', fontWeight: '500', color: text, marginBottom: '8px' },
      '.Input': { border: `1px solid ${stroke}`, borderRadius: '999px', boxShadow: 'none', padding: '10px 16px' },
      '.Input:focus': { border: `1px solid ${text}`, boxShadow: 'none' },
      '.Input--invalid': { border: `1px solid ${danger}`, boxShadow: 'none' },
      '.Error': { fontSize: '13px', marginTop: '8px' },
      // A chosen method is white with one ink line, as everything chosen
      '.AccordionItem': { border: `1px solid ${stroke}`, boxShadow: 'none', backgroundColor: fill, padding: '14px 16px' },
      '.AccordionItem:hover': { color: text },
      '.AccordionItem--selected': { border: `1px solid ${chosenLine}`, backgroundColor: fill, color: text },
      '.RadioIcon': { width: '18px' },
      '.RadioIconOuter': { stroke },
      '.RadioIconInner': { fill: text },
    },
  }
}

const fonts = [{ cssSrc: 'https://fonts.googleapis.com/css2?family=Be+Vietnam+Pro:wght@400;500&display=swap' }]

type Session = { sessionId: string; orderId: string; clientSecret: string; email?: string; total: number }

/** What the page asks Stripe to be paid for: which pattern, which products and how many, each shop's delivery */
export type CheckoutRequest = {
  garmentId?: string
  items: { sourceId: string; handle: string; variantId?: number; units: number }[]
  shipping: Record<string, string>
}
type Pay = {
  request: CheckoutRequest
  /** What's still missing before Pay can be pressed (the address), in words; null when nothing is */
  missing: string | null
  address?: Address
  session: Session | null
  failed: string | null
  retry: () => void
  onPaid: (sessionId: string) => void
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
  missing,
  address,
  onPaid,
  children,
}: {
  request: CheckoutRequest
  missing: string | null
  address?: Address
  onPaid: (sessionId: string) => void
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
          if (res.status === 409 && request.garmentId) {
            if (answer.error?.includes('processed'))
              toast.info('Your payment for this pattern is still being processed, so you can’t be charged twice. It opens as soon as it clears.', {
                duration: 10_000,
              })
            return router.replace(`/garment/${request.garmentId}`)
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
  }, [body, request.garmentId, router, attempt])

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
    missing,
    address,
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

function SecureMark() {
  return (
    <span className="flex items-center gap-1 text-muted-foreground">
      <IconLock aria-hidden className="size-3.5" />
      Encrypted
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

/** How you pay: card first, one method open at a time. A section of the checkout's one panel, under its own heading */
export function PaymentFields() {
  const { session, failed, retry } = usePay()
  return (
    <CheckoutStep title="Payment" meta={<SecureMark />}>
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
    </CheckoutStep>
  )
}

/** One part of the checkout's panel: a small heading, an optional note or button on its right, then what it holds */
export function CheckoutStep({ title, meta, children }: { title: string; meta?: React.ReactNode; children: React.ReactNode }) {
  return (
    <section aria-label={title} className="flex flex-col gap-3">
      <div className="flex min-h-8 items-center justify-between gap-3">
        <h3 className="text-sm font-medium">{title}</h3>
        {meta && <span className="text-xs">{meta}</span>}
      </div>
      {children}
    </section>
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
  // Which methods show is set by paymentMethodSetup in lib/stripe.ts
  return (
    <PaymentElement
      options={{
        layout: { type: 'accordion', defaultCollapsed: false, radios: 'if_multiple', spacedAccordionItems: true },
        paymentMethodOrder: ['card', 'apple_pay', 'google_pay'],
        wallets: { applePay: 'auto', googlePay: 'auto' },
      }}
    />
  )
}

/** Under the summary: the right-to-cancel waiver, then Pay with the total, and why it can't be pressed yet */
export function PayAction() {
  const { session, failed } = usePay()
  if (session && !failed) return <LivePay />
  return <PayShell reason={failed ? 'Paying can’t start yet, so nothing can be charged.' : 'Loading the payment form…'} />
}

function Waiver({ agreed, onChange, disabled }: { agreed: boolean; onChange?: (v: boolean) => void; disabled?: boolean }) {
  return (
    <label className="flex items-start gap-3 text-xs text-muted-foreground">
      <Checkbox checked={agreed} onCheckedChange={onChange} disabled={disabled} className="mt-0.5" />
      <span>
        Start straight away. I can’t cancel once I open the pattern or the guide; until then I can within 14 days.{' '}
        <Link href="/legal/refunds" target="_blank" rel="noopener" className="underline underline-offset-4">
          Refunds
        </Link>
      </span>
    </label>
  )
}

function Trust() {
  return (
    <p className="flex items-start gap-2 text-xs text-muted-foreground">
      <IconShieldLock aria-hidden className="size-4 shrink-0" />
      <span>
        Your card goes straight to Stripe, never to Sigrid. By paying you agree to the{' '}
        <Link href="/legal/terms" target="_blank" rel="noopener" className="underline underline-offset-4">
          terms
        </Link>
        .
      </span>
    </p>
  )
}

function PayShell({ reason }: { reason: string }) {
  const { session, request } = usePay()
  return (
    <div className="flex flex-col gap-4">
      {request.garmentId && <Waiver agreed={false} disabled />}
      <div className="flex flex-col gap-2">
        <Button size="lg" className="w-full" disabled>
          <IconLock data-icon="inline-start" />
          {session ? `Pay ${formatMoney(session.total, 'EUR')}` : 'Pay'}
        </Button>
        <p className="text-center text-xs text-muted-foreground">{reason}</p>
      </div>
      <Trust />
    </div>
  )
}

function LivePay() {
  const { request, missing, address, session, onPaid } = usePay()
  const state = useCheckoutElements()
  const withPattern = !!request.garmentId
  const [agreed, setAgreed] = useState(!withPattern)
  const [paying, setPaying] = useState(false)
  const [error, setError] = useState<string | null>(null)
  if (state.type !== 'success' || !session)
    return <PayShell reason={state.type === 'error' ? 'The payment form didn’t load, so nothing can be charged.' : 'Loading the payment form…'} />
  const { checkout } = state
  const { sessionId, orderId, email, total } = session

  const pay = async () => {
    setPaying(true)
    setError(null)
    try {
      // The address and the waiver go on the order before Stripe takes the payment, so they're kept with it
      const res = await fetch('/api/checkout', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ sessionId, orderId, address, ...(withPattern ? { acceptWithdrawalWaiver: true } : {}) }),
      })
      if (!res.ok) throw new Error('waiver')
    } catch {
      setPaying(false)
      setError('We couldn’t reach Sigrid, so nothing was charged. Check your connection, then press Pay again.')
      return
    }
    const result = await checkout.confirm({ redirect: 'if_required' })
    if (result.type === 'error') {
      setPaying(false)
      setError(result.error.message)
      return
    }
    onPaid(sessionId)
  }

  const disabled = !agreed || paying || !checkout.canConfirm || !!missing
  return (
    <div className="flex flex-col gap-4">
      {withPattern && <Waiver agreed={agreed} onChange={setAgreed} />}
      {error && (
        <StatusMessage status="error" title="The payment didn’t go through">
          {error}
        </StatusMessage>
      )}
      <div className="flex flex-col gap-2">
        <Button size="lg" className="w-full" disabled={disabled} onClick={pay}>
          {paying ? <Spinner data-icon="inline-start" /> : <IconLock data-icon="inline-start" />}
          {paying ? 'Paying…' : `Pay ${formatMoney(total, 'EUR')}`}
        </Button>
        <p className="text-center text-xs text-muted-foreground">
          {missing
            ? missing
            : !checkout.canConfirm
              ? 'Fill in your payment details to pay.'
              : !agreed
                ? 'Tick the box above to pay.'
                : email
                  ? `Your receipt goes to ${email}.`
                  : 'You’ll get a receipt by email.'}
        </p>
      </div>
      <Trust />
    </div>
  )
}

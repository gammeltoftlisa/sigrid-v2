// A Stripe test checkout to look at the card fields in Storybook (Patterns/Products/Checkout, Stripe fields):
// node --env-file=.env.development.local scripts/stripe-preview.mjs  → prints the client secret. Test mode only.
import Stripe from 'stripe'
const stripe = new Stripe(process.env.STRIPE_SECRET_KEY)
// The app's own setup (cards and wallets, no Link), made by paymentMethodSetup in lib/stripe.ts
const setup = (await stripe.paymentMethodConfigurations.list({ limit: 100 })).data.find((c) => c.name === 'Sigrid checkout' && c.active)
const s = await stripe.checkout.sessions.create({
  mode: 'payment', ui_mode: 'elements', ...(setup ? { payment_method_configuration: setup.id } : { allowed_payment_method_types: ['card'] }),
  line_items: [{ quantity: 1, price_data: { currency: 'eur', unit_amount: 3950, product_data: { name: 'Storybook preview' } } }],
  expires_at: Math.floor(Date.now() / 1000) + 23 * 3600,
  return_url: 'http://localhost:3000/checkout',
  metadata: { preview: 'storybook' },
})
console.log(s.client_secret)

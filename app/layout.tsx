import type { Metadata, Viewport } from 'next'
import { ClerkProvider } from '@clerk/nextjs'
import { SewingSync } from '@/components/patterns/sewing-sync'
import { Geist, Geist_Mono, Inter, Newsreader } from 'next/font/google'
import { TooltipProvider } from '@/components/ui/tooltip'
import { Toaster } from '@/components/ui/sonner'
import { MotionProvider } from '@/components/motion-provider'
import { ScrollFades } from '@/components/patterns/scroll-fades'
import { ThemeProvider } from '@/components/theme-provider'
import { Atmosphere } from '@/components/patterns/atmosphere'
import { clerkAppearance, clerkLocalization } from '@/lib/clerk-appearance'
import { StorageAlerts } from '@/components/storage-alerts'
import { ConsentProvider } from '@/components/consent'
import './globals.css'

// Display: a serif with optical sizing and a real italic for the accent line. Text: a crisp grotesk.
// Mono: kickers and labels. Free stand-ins for Season Collection (a paid family): once it's licensed,
// load it with next/font/local in place of these three.
const display = Newsreader({ variable: '--font-display-face-src', subsets: ['latin', 'latin-ext'], style: ['normal', 'italic'], axes: ['opsz'], display: 'swap' })
const body = Geist({ variable: '--font-text-face-src', subsets: ['latin', 'latin-ext'], display: 'swap' })
const mono = Geist_Mono({ variable: '--font-mono-face-src', subsets: ['latin'], display: 'swap' })
// The face of the whole app, as on the login: Apple's own where it's there (Mac, iPhone, iPad), Inter, its close
// cousin, everywhere else. The serif above is kept for the logo only.
const inter = Inter({ variable: '--font-auth', subsets: ['latin', 'latin-ext'], display: 'swap' })

export const metadata: Metadata = {
  // Every page names itself, then Sigrid: "Explore · Sigrid". Pages without a title of their own get the default
  title: { default: 'Sigrid – Sewing for everyone', template: '%s · Sigrid' },
  description: 'Sew your own clothes, one calm step at a time. Patterns in your size, with every step explained.',
}

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#F7F8F8' },
    { media: '(prefers-color-scheme: dark)', color: '#0F1110' },
  ],
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en" suppressHydrationWarning className={`${display.variable} ${body.variable} ${mono.variable} ${inter.variable} h-full antialiased`}>
      <body className="min-h-full bg-background font-sans text-foreground">
        <ClerkProvider signInUrl="/sign-in" signUpUrl="/sign-up" signInFallbackRedirectUrl="/home" signUpForceRedirectUrl="/onboarding" appearance={clerkAppearance} localization={clerkLocalization}>
          <ThemeProvider>
            <MotionProvider>
              <TooltipProvider>
                <Atmosphere />
                <SewingSync />
                <ConsentProvider>{children}</ConsentProvider>
                <Toaster position="bottom-center" />
                <ScrollFades />
                <StorageAlerts />
              </TooltipProvider>
            </MotionProvider>
          </ThemeProvider>
        </ClerkProvider>
      </body>
    </html>
  )
}

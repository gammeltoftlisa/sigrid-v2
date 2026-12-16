import * as motion from 'motion/react-client'
import Image from 'next/image'
import { Inter } from 'next/font/google'

import { AuthBack } from '@/components/patterns/auth-back'
import { CuttingTable } from '@/components/patterns/sketchbook'

// Apple's own face where it's there (Mac, iPhone, iPad); Inter, its close cousin, everywhere else
const inter = Inter({ variable: '--font-auth', subsets: ['latin', 'latin-ext'], display: 'swap' })

/**
 * Logging in and signing up: one white form, built like a square of the mat, lifted off it and casting
 * the squares' colours as its shadow, over a cutting mat lying in perspective where a square at a time
 * holds coloured cloth with a garment on it. Always exactly one screen tall, never
 * scrolling. No menu, since there's nowhere to go yet.
 */
export function AuthShell({ children }: { children: React.ReactNode }) {
  return (
    <main className={`auth-shell ${inter.variable}`}>
      <CuttingTable />
      {/* The wordmark, top and centre over the mat (in ink, or in bone on dark), and one line under it */}
      <div className="auth-brand">
        <div className="auth-logo">
          <Image src="/brand/sigrid-logo.svg" alt="Sigrid" width={140} height={57} priority unoptimized className="auth-logo-ink" />
          <Image src="/brand/sigrid-logo-white.svg" alt="" width={140} height={57} priority unoptimized className="auth-logo-bone" />
        </div>
        <p className="auth-quote">Make your own clothes, one calm step at a time.</p>
      </div>
      <div className="auth-column">
        {/* The one arrival on Sigrid: once the mat is in (1.8s, in the global CSS), the form rises from the bottom edge */}
        <motion.div
          className="auth-sheet"
          initial={{ y: '105%' }}
          animate={{ y: 0 }}
          transition={{ type: 'spring', visualDuration: 0.9, bounce: 0.12, delay: 1.3 }}
        >
          {/* The colour of the squares, blurred, as the light the form casts on the mat */}
          <span className="auth-glow" aria-hidden />
          <div className="auth-card">
            <AuthBack />
            {children}
          </div>
        </motion.div>
      </div>
    </main>
  )
}

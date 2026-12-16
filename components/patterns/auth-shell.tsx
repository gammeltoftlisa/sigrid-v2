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
      <div className="auth-column">
        <div className="auth-sheet">
          {/* The colour of the squares, blurred, as the light the form casts on the mat */}
          <span className="auth-glow" aria-hidden />
          <div className="auth-card">
            <AuthBack />
            {children}
          </div>
        </div>
      </div>
    </main>
  )
}

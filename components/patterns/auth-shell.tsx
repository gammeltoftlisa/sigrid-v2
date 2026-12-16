import { Inter } from 'next/font/google'

import { AuthBack } from '@/components/patterns/auth-back'
import { CuttingTable } from '@/components/patterns/sketchbook'

// Apple's own face where it's there (Mac, iPhone, iPad); Inter, its close cousin, everywhere else
const inter = Inter({ variable: '--font-auth', subsets: ['latin', 'latin-ext'], display: 'swap' })

/**
 * Logging in and signing up: one white form framed by a fine line, in focus, over a cutting mat lying
 * in perspective, where a few squares hold silk-coloured cloth with a garment on it. Always exactly one screen tall, never
 * scrolling. No menu, since there's nowhere to go yet.
 */
export function AuthShell({ children }: { children: React.ReactNode }) {
  return (
    <main className={`auth-shell ${inter.variable}`}>
      <CuttingTable />
      <div className="auth-column">
        <div className="auth-card">
          <AuthBack />
          {children}
        </div>
      </div>
    </main>
  )
}

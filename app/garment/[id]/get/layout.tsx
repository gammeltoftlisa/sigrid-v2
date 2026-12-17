import type { Metadata } from 'next'

export const metadata: Metadata = { title: 'What you need' }

export default function GetLayout({ children }: { children: React.ReactNode }) {
  return children
}

'use client'

import { useTheme } from 'next-themes'

/** Whether the screen is dark right now; undefined until the theme is known (server and first render) */
export function useDark(): boolean | undefined {
  const { forcedTheme, resolvedTheme } = useTheme()
  const theme = forcedTheme ?? resolvedTheme
  return theme === undefined ? undefined : theme === 'dark'
}

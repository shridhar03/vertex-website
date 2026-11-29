'use client'
import { ThemeProvider } from 'next-themes'
import { LangProvider } from './lang'

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <ThemeProvider attribute="data-theme" defaultTheme="dark" enableSystem={false} disableTransitionOnChange>
      <LangProvider>{children}</LangProvider>
    </ThemeProvider>
  )
}

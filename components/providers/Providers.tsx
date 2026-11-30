'use client'
import { ThemeProvider } from 'next-themes'
import { PalettePreview } from './PalettePreview'

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <ThemeProvider attribute="data-theme" defaultTheme="light" enableSystem={false} disableTransitionOnChange>
      <PalettePreview />
      {children}
    </ThemeProvider>
  )
}

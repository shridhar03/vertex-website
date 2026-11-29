'use client'
import { Moon, Sun } from 'lucide-react'
import { useTheme } from 'next-themes'

export function ThemeToggle() {
  const { resolvedTheme, setTheme } = useTheme()
  const isLight = resolvedTheme === 'light'
  return (
    <button
      type="button"
      onClick={() => setTheme(isLight ? 'dark' : 'light')}
      className="inline-flex size-11 items-center justify-center rounded-full text-muted-foreground hover:text-foreground hover:bg-muted cursor-pointer transition-colors"
      aria-label={isLight ? 'Switch to dark theme' : 'Switch to light theme'}>
      <Sun className="size-5 hidden [[data-theme=light]_&]:block" aria-hidden />
      <Moon className="size-5 [[data-theme=light]_&]:hidden" aria-hidden />
    </button>
  )
}

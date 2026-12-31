'use client'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useEffect, useState } from 'react'
import { Menu, X } from 'lucide-react'
import { Logo } from '@/components/brand/Logo'
import { Button } from '@/components/ui/button'
import { copy } from '@/content/copy'
import { ThemeToggle } from './ThemeToggle'
import { cn } from '@/lib/utils'

const nav = [
  { href: '/courses/python-full-stack', label: 'Python Full Stack' },
  { href: '/courses/java-full-stack', label: 'Java Full Stack' },
  { href: '/handbook', label: 'Tech School' },
  { href: '/assessment', label: 'Placement Assessment' },
  { href: '/about', label: copy['nav.about'] },
  { href: '/contact', label: copy['nav.contact'] },
]

export function Header() {
  const pathname = usePathname()
  const [open, setOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])
  // eslint-disable-next-line react-hooks/set-state-in-effect -- close the mobile menu after navigation
  useEffect(() => setOpen(false), [pathname])
  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false)
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open])

  return (
    <header
      className={cn(
        'fixed inset-x-0 top-[var(--bulletin-height)] z-50 h-[var(--header-height)] transition-[background-color,border-color] duration-300',
        scrolled || open ? 'bg-[var(--header-bg)] backdrop-blur-xl border-b border-border' : 'border-b border-transparent',
      )}>
      <div className="container-v flex h-full items-center justify-between gap-4">
        <Link href="/" className="rounded-md" aria-label="Vertex Technologies home">
          <Logo />
        </Link>
        <nav aria-label="Main" className="hidden xl:block">
          <ul className="flex items-center gap-1">
            {nav.map((n) => (
              <li key={n.href}>
                <Link
                  href={n.href}
                  aria-current={pathname === n.href ? 'page' : undefined}
                  className="whitespace-nowrap rounded-full px-4 py-2 text-sm text-muted-foreground transition-colors hover:text-foreground aria-[current=page]:text-foreground aria-[current=page]:bg-muted">
                  {n.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <div className="flex items-center gap-1.5">
          <ThemeToggle />
          <Button asChild size="sm" className="hidden sm:inline-flex">
            <Link href="/contact#enquire">{copy['cta.enquire']}</Link>
          </Button>
          <button
            type="button"
            className="inline-flex size-11 items-center justify-center rounded-full xl:hidden cursor-pointer hover:bg-muted"
            aria-expanded={open}
            aria-controls="mobile-nav"
            aria-label={open ? 'Close menu' : 'Open menu'}
            onClick={() => setOpen((o) => !o)}>
            {open ? <X className="size-5" aria-hidden /> : <Menu className="size-5" aria-hidden />}
          </button>
        </div>
      </div>
      <nav id="mobile-nav" aria-label="Mobile" hidden={!open} className="xl:hidden border-t border-border bg-[var(--color-bg)]">
        <ul className="container-v flex flex-col py-4">
          {nav.map((n) => (
            <li key={n.href}>
              <Link href={n.href} aria-current={pathname === n.href ? 'page' : undefined} className="flex min-h-12 items-center text-lg font-heading aria-[current=page]:text-brand">
                {n.label}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </header>
  )
}

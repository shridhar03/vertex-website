import type { CSSProperties } from 'react'
import { cn } from '@/lib/utils'

const base = process.env.NEXT_PUBLIC_BASE_PATH ?? ''
const stills = {
  '--still-light': `url(${base}/hero-still-light.svg)`,
  '--still-dark': `url(${base}/hero-still.svg)`,
} as CSSProperties

/**
 * Generative still (seeded code network, scripts/gen-still.ts). Always rendered first so the hero is never blank;
 * stays as the only visual on the low tier, under reduced motion, and after a WebGL failure.
 * A CSS background (not <img>) so only the active theme's file is fetched. Decorative.
 */
export function StillHero({ hidden = false, className }: { hidden?: boolean; className?: string }) {
  return (
    <div
      aria-hidden="true"
      style={stills}
      className={cn(
        'absolute inset-0 bg-cover bg-center bg-no-repeat transition-opacity duration-[1400ms] ease-out motion-reduce:transition-none',
        'bg-[image:var(--still-light)] dark:bg-[image:var(--still-dark)]',
        hidden ? 'opacity-0' : 'opacity-60',
        className,
      )}
    />
  )
}

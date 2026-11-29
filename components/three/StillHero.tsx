import { cn } from '@/lib/utils'

/**
 * Generative still (seeded code network, scripts/gen-still.ts). Always rendered first so the hero is never blank;
 * stays as the only visual on the low tier, under reduced motion, and after a WebGL failure.
 * A CSS background (not <img>) so only the active theme's file is fetched. Decorative.
 */
export function StillHero({ hidden = false, className }: { hidden?: boolean; className?: string }) {
  return (
    <div
      aria-hidden="true"
      className={cn(
        'absolute inset-0 bg-cover bg-center bg-no-repeat transition-opacity duration-[1400ms] ease-out motion-reduce:transition-none',
        'bg-[url(/hero-still-light.svg)] dark:bg-[url(/hero-still.svg)]',
        hidden ? 'opacity-0' : 'opacity-60',
        className,
      )}
    />
  )
}

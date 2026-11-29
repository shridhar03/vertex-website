import { cn } from '@/lib/utils'

/** Vertex mark: a "V" of two graph edges meeting at one glowing node. */
export function LogoMark({ className, title }: { className?: string; title?: string }) {
  return (
    <svg viewBox="0 0 32 32" className={cn('size-8', className)} role={title ? 'img' : undefined} aria-hidden={title ? undefined : true} aria-label={title}>
      <path d="M5 6 L16 25 L27 6" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="5" cy="6" r="2.3" fill="currentColor" />
      <circle cx="27" cy="6" r="2.3" fill="currentColor" />
      <circle cx="16" cy="25" r="5" fill="var(--color-glow)" />
      <circle cx="16" cy="25" r="3.2" fill="var(--color-primary)" />
    </svg>
  )
}

export function Logo({ className }: { className?: string }) {
  return (
    <span className={cn('inline-flex items-center gap-2.5', className)}>
      <LogoMark />
      <span className="flex flex-col leading-none">
        <span className="font-display text-[1.05rem] font-semibold tracking-[0.04em]">VERTEX</span>
        <span className="font-mono text-[0.58rem] tracking-[0.2em] text-muted-foreground">TECHNOLOGIES</span>
      </span>
    </span>
  )
}

import { useId } from 'react'
import { cn } from '@/lib/utils'

/** Vertex mark: a faceted "V", one half in the text colour (navy on light, light on dark), one half gold. */
export function LogoMark({ className, title }: { className?: string; title?: string }) {
  const id = useId().replace(/:/g, '')
  return (
    <svg viewBox="0 0 530 469" className={cn('h-8 w-9', className)} role={title ? 'img' : undefined} aria-hidden={title ? undefined : true} aria-label={title}>
      <defs>
        <linearGradient id={`vg${id}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#b8862b" /><stop offset="0.45" stopColor="#f3dc7a" /><stop offset="1" stopColor="#c99a2e" />
        </linearGradient>
      </defs>
      <path d="M0 0 L165 72 L265 254 L265 469 Z" fill="currentColor" />
      <path d="M265 254 L365 72 L530 0 L265 469 Z" fill={`url(#vg${id})`} />
    </svg>
  )
}

export function Logo({ className }: { className?: string }) {
  return (
    <span className={cn('inline-flex items-center gap-2.5', className)}>
      <LogoMark />
      <span className="flex flex-col leading-none">
        <span className="font-heading text-[1.05rem] font-semibold tracking-[0.08em]">VERTEX</span>
        <span className="mt-0.5 text-[0.58rem] font-semibold tracking-[0.2em] text-[#c9a43a]">TECHNOLOGIES</span>
      </span>
    </span>
  )
}

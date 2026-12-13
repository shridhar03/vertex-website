/* eslint-disable @next/next/no-img-element */
import { cn } from '@/lib/utils'

const base = process.env.NEXT_PUBLIC_BASE_PATH ?? ''

/**
 * The Vertex Technologies logo, used exactly as supplied (public/brand, cropped from the original file only to trim
 * the empty margin). Never redraw or recolour it. On the dark site it sits on its own light tile.
 */
export function LogoMark({ className, title }: { className?: string; title?: string }) {
  return (
    <img src={`${base}/brand/vertex-mark-sm.png`} alt={title ?? ''} aria-hidden={title ? undefined : true}
      className={cn('size-8 rounded-md object-contain', className)} />
  )
}

export function Logo({ className }: { className?: string }) {
  return (
    <img src={`${base}/brand/vertex-logo-sm.png`} alt="Vertex Technologies" width={380} height={400}
      className={cn('h-14 w-auto rounded-lg', className)} />
  )
}

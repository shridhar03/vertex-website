/* eslint-disable @next/next/no-img-element */
import { cn } from '@/lib/utils'

const base = process.env.NEXT_PUBLIC_BASE_PATH ?? ''

/**
 * The Vertex Technologies logo, used exactly as supplied (public/brand/vertex-logo.jpg; other files are only resized
 * copies of it, never cropped, redrawn or recoloured). On the dark site it sits on its own light tile.
 */
export function LogoMark({ className, title }: { className?: string; title?: string }) {
  return (
    <img src={`${base}/brand/vertex-mark-sm.png`} alt={title ?? ''} aria-hidden={title ? undefined : true}
      className={cn('size-8 rounded-md object-contain', className)} />
  )
}

export function Logo({ className }: { className?: string }) {
  return (
    <img src={`${base}/brand/vertex-logo-sm.png`} alt="Vertex Technologies" width={400} height={400}
      className={cn('h-14 w-auto rounded-lg', className)} />
  )
}

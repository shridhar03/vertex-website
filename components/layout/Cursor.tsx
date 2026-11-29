'use client'
import { useEffect, useRef } from 'react'
import { useFinePointer, useReducedMotion } from '@/lib/motion/useReducedMotion'

/** Desktop-only trailing ring cursor. The native cursor stays visible for accessibility. */
export function Cursor() {
  const fine = useFinePointer()
  const reduced = useReducedMotion()
  const ring = useRef<HTMLDivElement>(null)
  const enabled = fine && !reduced

  useEffect(() => {
    if (!enabled) return
    let x = -100, y = -100, cx = -100, cy = -100, raf = 0, active = false
    const move = (e: PointerEvent) => {
      x = e.clientX; y = e.clientY
      const t = e.target as Element | null
      active = !!t?.closest('a,button,[role=button],input,select,textarea,summary,[data-cursor]')
    }
    const loop = () => {
      cx += (x - cx) * 0.2; cy += (y - cy) * 0.2
      if (ring.current) {
        ring.current.style.transform = `translate3d(${cx}px, ${cy}px, 0) translate(-50%, -50%) scale(${active ? 1.8 : 1})`
      }
      raf = requestAnimationFrame(loop)
    }
    window.addEventListener('pointermove', move, { passive: true })
    raf = requestAnimationFrame(loop)
    return () => { window.removeEventListener('pointermove', move); cancelAnimationFrame(raf) }
  }, [enabled])

  if (!enabled) return null
  return (
    <div
      ref={ring}
      aria-hidden
      data-testid="cursor"
      className="pointer-events-none fixed left-0 top-0 z-[70] size-7 rounded-full border border-[var(--color-primary)] mix-blend-difference transition-[width,height] duration-200"
    />
  )
}

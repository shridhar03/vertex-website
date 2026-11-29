'use client'
import { useEffect, useRef } from 'react'
import { useFinePointer, useReducedMotion } from '@/lib/motion/useReducedMotion'

/** Magnetic pull toward the cursor for 1–2 focal CTAs per screen. Desktop + motion-allowed only. */
export function Magnetic({ children, strength = 0.3 }: { children: React.ReactNode; strength?: number }) {
  const ref = useRef<HTMLSpanElement>(null)
  const fine = useFinePointer()
  const reduced = useReducedMotion()
  useEffect(() => {
    const el = ref.current
    if (!el || !fine || reduced) return
    const onMove = (e: PointerEvent) => {
      const r = el.getBoundingClientRect()
      const x = (e.clientX - r.left - r.width / 2) * strength
      const y = (e.clientY - r.top - r.height / 2) * strength
      el.style.transform = `translate3d(${x}px, ${y}px, 0)`
    }
    const onLeave = () => { el.style.transform = 'translate3d(0,0,0)' }
    el.addEventListener('pointermove', onMove)
    el.addEventListener('pointerleave', onLeave)
    return () => { el.removeEventListener('pointermove', onMove); el.removeEventListener('pointerleave', onLeave) }
  }, [fine, reduced, strength])
  return <span ref={ref} className="inline-block transition-transform duration-300 ease-out will-change-transform">{children}</span>
}

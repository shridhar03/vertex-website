'use client'
import { useEffect, useRef, useState } from 'react'
import { isPlaceholder } from '@/content/site'

/**
 * Animated counter. Only animates real numbers; a placeholder like "[ADD REAL STAT]" renders as-is.
 */
export function Counter({ value, suffix = '' }: { value: string; suffix?: string }) {
  const target = Number(value)
  const real = !isPlaceholder(value) && Number.isFinite(target)
  const [n, setN] = useState(real ? 0 : NaN)
  const ref = useRef<HTMLSpanElement>(null)
  useEffect(() => {
    if (!real) return
    const el = ref.current
    if (!el) return
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return
      io.disconnect()
      if (reduced) { setN(target); return }
      const start = performance.now()
      const step = (t: number) => {
        const p = Math.min(1, (t - start) / 1400)
        setN(Math.round(target * (1 - Math.pow(1 - p, 3))))
        if (p < 1) requestAnimationFrame(step)
      }
      requestAnimationFrame(step)
    })
    io.observe(el)
    return () => io.disconnect()
  }, [real, target])
  if (!real) return <span className="placeholder-tag">{value}</span>
  return <span ref={ref} className="tabular-nums" aria-label={`${target}${suffix}`}>{n}{suffix}</span>
}

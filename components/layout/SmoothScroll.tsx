'use client'
import { useEffect } from 'react'
import { useReducedMotion } from '@/lib/motion/useReducedMotion'

/** Lenis smooth scroll, synced with GSAP ScrollTrigger. Off for reduced motion and touch devices. */
export function SmoothScroll() {
  const reduced = useReducedMotion()
  useEffect(() => {
    if (reduced || window.matchMedia('(pointer: coarse)').matches) return
    let cancelled = false
    let cleanup = () => {}
    ;(async () => {
      const [{ default: Lenis }, { gsap }, { ScrollTrigger }] = await Promise.all([
        import('lenis'),
        import('gsap'),
        import('gsap/ScrollTrigger'),
      ])
      if (cancelled) return
      gsap.registerPlugin(ScrollTrigger)
      const lenis = new Lenis({ lerp: 0.1, anchors: { offset: -80 } })
      lenis.on('scroll', ScrollTrigger.update)
      const tick = (time: number) => lenis.raf(time * 1000)
      gsap.ticker.add(tick)
      gsap.ticker.lagSmoothing(0)
      cleanup = () => { gsap.ticker.remove(tick); lenis.destroy() }
    })()
    return () => { cancelled = true; cleanup() }
  }, [reduced])
  return null
}

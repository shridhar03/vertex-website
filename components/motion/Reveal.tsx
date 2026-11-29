'use client'
import { useEffect, useRef } from 'react'
import { cn } from '@/lib/utils'

/**
 * Fades/slides children in when they enter the viewport. Pure CSS + IntersectionObserver (no GSAP).
 * Content is visible by default (no-JS, reduced motion); the hidden state is only applied once JS runs.
 */
export function Reveal({ children, className, delay = 0, as: Tag = 'div' }: { children: React.ReactNode; className?: string; delay?: number; as?: 'div' | 'li' | 'section' }) {
  const ref = useRef<HTMLElement>(null)
  useEffect(() => {
    const el = ref.current
    if (!el || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    el.dataset.reveal = 'hidden'
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          el.dataset.reveal = 'shown'
          io.disconnect()
        }
      },
      { rootMargin: '0px 0px -10% 0px' },
    )
    io.observe(el)
    return () => io.disconnect()
  }, [])
  return (
    // @ts-expect-error polymorphic ref
    <Tag ref={ref} style={{ transitionDelay: `${delay}ms` }} className={cn('reveal', className)}>
      {children}
    </Tag>
  )
}

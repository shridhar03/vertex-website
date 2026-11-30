'use client'
import { Fragment, useEffect, useRef } from 'react'
import { cn } from '@/lib/utils'

/**
 * Split-text reveal: each word slides up from a mask when the heading enters view.
 * Words are real text nodes (screen readers read the full sentence via aria-label on the wrapper).
 */
export function SplitReveal({ text, as: Tag = 'h2', className, stagger = 40 }: { text: string; as?: 'h1' | 'h2' | 'h3' | 'p'; className?: string; stagger?: number }) {
  const ref = useRef<HTMLElement>(null)
  useEffect(() => {
    const el = ref.current
    if (!el || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    el.dataset.split = 'hidden'
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) { el.dataset.split = 'shown'; io.disconnect() }
    })
    io.observe(el)
    return () => io.disconnect()
  }, [text])
  const words = text.split(' ')
  return (
    // @ts-expect-error polymorphic ref
    <Tag ref={ref} className={cn('split', className)} aria-label={text}>
      {words.map((w, i) => (
        // The space sits between the inline-block masks: inside one, it would be trimmed as trailing whitespace.
        <Fragment key={i}>
          <span aria-hidden className="split-mask">
            <span className="split-word" style={{ transitionDelay: `${i * stagger}ms` }}>{w}</span>
          </span>
          {i < words.length - 1 ? ' ' : null}
        </Fragment>
      ))}
    </Tag>
  )
}

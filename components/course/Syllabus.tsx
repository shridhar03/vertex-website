'use client'
import { useEffect, useRef } from 'react'
import type { Course } from '@/content/courses'
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion'
import { copy } from '@/content/copy'

/** Syllabus: a vertical line fills as the section scrolls past (static/full under reduced motion) beside a multi-open accordion. */
export function Syllabus({ course }: { course: Course }) {
  const root = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const el = root.current
    if (!el) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      el.style.setProperty('--p', '1')
      return
    }
    let raf = 0
    const update = () => {
      raf = 0
      const r = el.getBoundingClientRect()
      const vh = window.innerHeight
      const p = Math.min(1, Math.max(0, (vh * 0.6 - r.top) / r.height))
      el.style.setProperty('--p', p.toFixed(3))
    }
    const onScroll = () => { if (!raf) raf = requestAnimationFrame(update) }
    update()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    return () => {
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
      if (raf) cancelAnimationFrame(raf)
    }
  }, [])

  return (
    <section aria-labelledby="syllabus-h" className="container-v section-v">
      <h2 id="syllabus-h" className="text-h2 font-display uppercase">{copy['course.syllabusTitle']}</h2>
      <div ref={root} style={{ '--p': 1 } as React.CSSProperties} className="relative mt-8 grid grid-cols-[1.5rem_1fr] gap-4 md:gap-8">
        <div aria-hidden className="relative">
          <div className="absolute inset-y-0 left-1/2 w-px -translate-x-1/2 bg-border" />
          <div
            className="absolute inset-y-0 left-1/2 w-0.5 -translate-x-1/2 origin-top bg-primary shadow-[0_0_12px_var(--color-glow)]"
            style={{ transform: 'translateX(-50%) scaleY(var(--p))' }}
          />
        </div>
        <Accordion type="multiple" className="border-t border-border">
          {course.modules.map((m, i) => {
            const n = String(i + 1).padStart(2, '0')
            return (
              <AccordionItem key={m.title} value={`m-${i}`}>
                <AccordionTrigger>Module {n} — {m.title}</AccordionTrigger>
                <AccordionContent>
                  <ul className="list-disc space-y-1 pl-5">
                    {m.topics.map((t) => <li key={t}>{t}</li>)}
                  </ul>
                </AccordionContent>
              </AccordionItem>
            )
          })}
        </Accordion>
      </div>
    </section>
  )
}

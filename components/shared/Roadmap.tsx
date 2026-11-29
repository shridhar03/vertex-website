'use client'
import { useEffect, useRef } from 'react'
import { roadmapSteps, type Course } from '@/content/courses'
import { useReducedMotion } from '@/lib/motion/useReducedMotion'
import { cn } from '@/lib/utils'

/**
 * Animated 4-step "3D" roadmap: Mini 1 → Mini 2 → Major → Live.
 * Cards sit on a tilted plane (CSS 3D); a glowing path draws as you scroll (GSAP ScrollTrigger, lazy-loaded).
 * When a course is given, card titles show that course's project names.
 */
export function Roadmap({ course }: { course?: Course }) {
  const root = useRef<HTMLDivElement>(null)
  const reduced = useReducedMotion()

  useEffect(() => {
    const el = root.current
    if (!el || reduced) return
    let ctx: { revert: () => void } | undefined
    let cancelled = false
    // Load GSAP only when the roadmap is about to scroll into view (keeps it off the initial main thread).
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return
      io.disconnect()
      void init()
    }, { rootMargin: '600px 0px' })
    io.observe(el)
    const init = async () => {
      const [{ gsap }, { ScrollTrigger }] = await Promise.all([import('gsap'), import('gsap/ScrollTrigger')])
      if (cancelled) return
      gsap.registerPlugin(ScrollTrigger)
      ctx = gsap.context(() => {
        const tl = gsap.timeline({ scrollTrigger: { trigger: el, start: 'top 75%', end: 'bottom 60%', scrub: 0.6 } })
        tl.fromTo('[data-rm-line]', { scaleX: 0 }, { scaleX: 1, ease: 'none' }, 0)
        tl.fromTo('[data-rm-step]', { y: 60, opacity: 0, rotateX: -25 }, { y: 0, opacity: 1, rotateX: 0, stagger: 0.18, ease: 'power2.out' }, 0)
      }, el)
    }
    return () => { cancelled = true; io.disconnect(); ctx?.revert() }
  }, [reduced])

  return (
    <div ref={root} className="relative [perspective:1400px]">
      <div aria-hidden className="absolute left-0 right-0 top-[3.25rem] hidden h-px md:block">
        <div data-rm-line className="h-full origin-left bg-gradient-to-r from-[var(--color-signal)] via-[var(--color-primary)] to-[var(--color-primary)] shadow-[0_0_16px_var(--color-glow)]" />
      </div>
      <ol className="relative grid gap-4 md:grid-cols-4 md:[transform:rotateX(8deg)] md:[transform-style:preserve-3d]">
        {roadmapSteps.map((s, i) => {
          const p = course?.projects[i]
          return (
            <li key={s.label} data-rm-step className="relative">
              <div className="mb-5 flex items-center gap-3">
                <span
                  className={cn(
                    'relative z-10 grid size-[2.5rem] place-items-center rounded-full border font-mono text-sm',
                    s.kind === 'live' ? 'border-primary bg-primary text-primary-foreground shadow-[0_0_24px_var(--color-glow)]' : 'border-border-strong bg-card',
                  )}
                  style={{ borderColor: s.kind === 'live' ? undefined : 'var(--color-border-strong)' }}>
                  {String(i + 1).padStart(2, '0')}
                </span>
                <span className="eyebrow">{s.label}</span>
              </div>
              <div className="h-full rounded-[var(--card-radius)] border border-border bg-card p-5 shadow-[var(--shadow-card)]">
                <h3 className="text-xl font-semibold">{p?.title ?? s.label}</h3>
                <p className="mt-2 text-sm text-muted-foreground">{p?.summary ?? s.text}</p>
              </div>
            </li>
          )
        })}
      </ol>
    </div>
  )
}

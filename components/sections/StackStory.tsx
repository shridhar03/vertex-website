'use client'
import { useEffect, useRef } from 'react'
import { SplitReveal } from '@/components/motion/SplitReveal'
import { sceneStore } from '@/lib/three/scene-store'
import { useReducedMotion } from '@/lib/motion/useReducedMotion'

const panes = [
  {
    id: 'frontend',
    label: 'Frontend · React',
    code: `function CourseList({ courses }) {
  return (
    <ul>
      {courses.map((c) => (
        <li key={c.id}>{c.title}</li>
      ))}
    </ul>
  )
}`,
  },
  {
    id: 'api',
    label: 'API · Django REST',
    code: `class CourseViewSet(ModelViewSet):
    queryset = Course.objects.all()
    serializer_class = CourseSerializer

    # GET /api/courses/ -> JSON list`,
  },
  {
    id: 'database',
    label: 'Database · SQL',
    code: `CREATE TABLE courses (
  id SERIAL PRIMARY KEY,
  title VARCHAR(120) NOT NULL,
  created_at TIMESTAMP DEFAULT now()
);`,
  },
]

export function StackStory() {
  const root = useRef<HTMLDivElement>(null)
  const reduced = useReducedMotion()

  useEffect(() => {
    const el = root.current
    if (!el || reduced || !window.matchMedia('(min-width: 768px)').matches) return
    let ctx: { revert: () => void } | undefined
    let cancelled = false
    ;(async () => {
      const [{ gsap }, { ScrollTrigger }] = await Promise.all([import('gsap'), import('gsap/ScrollTrigger')])
      if (cancelled) return
      gsap.registerPlugin(ScrollTrigger)
      ctx = gsap.context(() => {
        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: el,
            start: 'top top',
            end: '+=1400',
            pin: true,
            scrub: 0.6,
            onToggle: (self) => { if (self.isActive) sceneStore.set({ scene: 'stack' }) },
            onUpdate: (self) => sceneStore.set({ scene: 'stack', progress: self.progress }),
          },
        })
        tl.fromTo('[data-pane]', { y: 80, opacity: 0, rotateX: -18 }, { y: 0, opacity: 1, rotateX: 0, stagger: 0.8, ease: 'power2.out' }, 0)
        tl.fromTo('[data-pane-link]', { opacity: 0, scaleX: 0 }, { opacity: 1, scaleX: 1, stagger: 0.8, ease: 'none' }, 0.5)
      }, el)
    })()
    return () => { cancelled = true; ctx?.revert() }
  }, [reduced])

  return (
    // The outer <section> is the node React hides when this route goes into a hidden <Activity>.
    // GSAP pins and later reverts only the inner wrapper, so its cleanup can never undo React's display:none.
    <section aria-labelledby="stack-title">
     <div ref={root} className="container-v section-v md:flex md:min-h-screen md:flex-col md:justify-center md:py-16">
      <div id="stack-title"><SplitReveal text="One project, three layers" as="h2" className="font-display text-3xl font-semibold md:text-5xl" /></div>
      <p className="mt-4 font-mono text-sm text-[var(--color-signal-text)]">frontend → API → database</p>
      <div className="mt-8 grid gap-4 md:grid-cols-3 md:[perspective:1400px]">
        {panes.map((p, i) => (
          <div key={p.id} data-pane className="relative min-w-0">
            <div className="min-w-0 rounded-[var(--card-radius)] border border-border bg-card p-4 shadow-[var(--shadow-card)]">
              <p className="mb-3 font-mono text-xs uppercase tracking-widest text-muted-foreground">{p.label}</p>
              <pre tabIndex={0} aria-label={`${p.label} code example`} className="max-w-full overflow-x-auto rounded-md bg-background p-3 font-mono text-xs leading-relaxed">
                <code>{p.code}</code>
              </pre>
            </div>
            {i < panes.length - 1 ? (
              <span data-pane-link aria-hidden className="absolute -right-4 top-1/2 hidden h-px w-4 origin-left bg-[var(--color-signal)] md:block" />
            ) : null}
          </div>
        ))}
      </div>
     </div>
    </section>
  )
}

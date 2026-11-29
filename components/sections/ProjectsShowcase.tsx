import { Reveal } from '@/components/motion/Reveal'
import { SplitReveal } from '@/components/motion/SplitReveal'
import { courseList } from '@/content/courses'
import { cn } from '@/lib/utils'

export function ProjectsShowcase() {
  const items = courseList.flatMap((c) => c.projects.filter((p) => p.kind !== 'live').map((p) => ({ ...p, course: c })))
  return (
    <section aria-labelledby="projects-title" className="container-v section-v">
      <div id="projects-title"><SplitReveal text="Projects you will build" className="font-display text-3xl font-semibold md:text-5xl" /></div>
      <ul className="mt-10 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {items.map((p, i) => (
          <Reveal as="li" key={`${p.course.slug}-${p.label}`} delay={(i % 3) * 80}>
            <article className="flex h-full min-w-0 flex-col rounded-[var(--card-radius)] border border-border bg-card p-6 shadow-[var(--shadow-card)]">
              <div className="flex flex-wrap items-center gap-2">
                <span className={cn('rounded-full border border-border px-3 py-1 font-mono text-xs', p.course.accent === 'python' ? 'text-python' : 'text-java')}>{p.course.shortTitle}</span>
                <span className="eyebrow">{p.label}</span>
              </div>
              <h3 className="mt-4 text-xl font-semibold">{p.title}</h3>
              <p className="mt-2 text-sm text-muted-foreground">{p.summary}</p>
              <ul className="mt-5 flex flex-wrap gap-2" aria-label="Tech stack">
                {p.stack.map((s) => (
                  <li key={s} className="rounded-md bg-muted px-2 py-1 font-mono text-xs text-muted-foreground">{s}</li>
                ))}
              </ul>
            </article>
          </Reveal>
        ))}
      </ul>
    </section>
  )
}

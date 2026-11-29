import type { Course } from '@/content/courses'
import { copy } from '@/content/copy'
import { Reveal } from '@/components/motion/Reveal'

function Chips({ items }: { items: string[] }) {
  return (
    <ul className="mt-4 flex flex-wrap gap-2">
      {items.map((s) => <li key={s} className="rounded-full border border-border px-3 py-1 font-mono text-xs text-muted-foreground">{s}</li>)}
    </ul>
  )
}

export function Projects({ course }: { course: Course }) {
  const regular = course.projects.filter((p) => p.kind !== 'live')
  const live = course.projects.find((p) => p.kind === 'live')
  return (
    <>
      <section aria-labelledby="projects-h" className="container-v section-v">
        <h2 id="projects-h" className="text-h2 font-display uppercase">{copy['course.projectsTitle']}</h2>
        <div className="mt-8 grid gap-4 md:grid-cols-3">
          {regular.map((p, i) => (
            <Reveal key={p.title} delay={i * 80}>
              <article className="h-full rounded-[var(--card-radius)] border border-border bg-card p-6 shadow-[var(--shadow-card)]">
                <p className="eyebrow">{p.label}</p>
                <h3 className="mt-3 text-xl font-semibold">{p.title}</h3>
                <p className="mt-2 text-muted-foreground">{p.summary}</p>
                <Chips items={p.stack} />
              </article>
            </Reveal>
          ))}
        </div>
      </section>
      {live && (
        <section aria-labelledby="live-h" className="container-v section-v">
          <div className="rounded-[var(--card-radius)] border border-primary bg-card p-8 shadow-[0_0_48px_var(--color-glow)] md:p-12">
            <p className="eyebrow">{live.label}</p>
            <h2 id="live-h" className="mt-3 text-h2 font-display uppercase">{live.title}</h2>
            <p className="mt-4 max-w-3xl text-lg text-muted-foreground">{live.summary}</p>
            <Chips items={live.stack} />
          </div>
        </section>
      )}
    </>
  )
}

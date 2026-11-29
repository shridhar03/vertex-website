import type { Course } from '@/content/courses'
import { Reveal } from '@/components/motion/Reveal'

export function Audience({ course }: { course: Course }) {
  return (
    <section aria-labelledby="audience-h" className="container-v section-v">
      <h2 id="audience-h" className="text-h2 font-display uppercase">Who it&rsquo;s for</h2>
      <div className="mt-8 grid gap-4 md:grid-cols-3">
        {course.audience.map((a, i) => (
          <Reveal key={a.title} delay={i * 80}>
            <div className="h-full rounded-[var(--card-radius)] border border-border bg-card p-6 shadow-[var(--shadow-card)]">
              <h3 className="text-xl font-semibold">{a.title}</h3>
              <p className="mt-2 text-muted-foreground">{a.text}</p>
            </div>
          </Reveal>
        ))}
      </div>
    </section>
  )
}

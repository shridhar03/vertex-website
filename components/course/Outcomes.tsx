import { Check } from 'lucide-react'
import type { Course } from '@/content/courses'

export function Outcomes({ course }: { course: Course }) {
  const accent = course.accent === 'python' ? 'text-python' : 'text-java'
  return (
    <section aria-labelledby="outcomes-h" className="container-v section-v">
      <h2 id="outcomes-h" className="text-h2 font-display uppercase">What you will be able to do</h2>
      <ul className="mt-8 grid gap-3 md:grid-cols-2">
        {course.outcomes.map((o) => (
          <li key={o} className="flex items-start gap-3 rounded-[var(--card-radius)] border border-border bg-card p-4">
            <Check aria-hidden className={`mt-0.5 size-5 shrink-0 ${accent}`} />
            <span>{o}</span>
          </li>
        ))}
      </ul>
    </section>
  )
}

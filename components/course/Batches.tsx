import type { Course } from '@/content/courses'
import { isPlaceholder } from '@/content/site'
import { cn } from '@/lib/utils'

export function Batches({ course }: { course: Course }) {
  const items = [
    { label: 'Duration', value: course.duration },
    { label: 'Batches', value: course.batches },
    { label: 'Mode', value: course.mode },
  ]
  return (
    <section aria-labelledby="batches-h" className="container-v section-v">
      <h2 id="batches-h" className="text-h2 font-display uppercase">Duration, batches and mode</h2>
      <div className="mt-8 grid gap-4 md:grid-cols-3">
        {items.map((i) => (
          <div key={i.label} className="rounded-[var(--card-radius)] border border-border bg-card p-6 shadow-[var(--shadow-card)]">
            <h3 className="eyebrow">{i.label}</h3>
            <p className={cn('mt-3 text-xl font-medium', isPlaceholder(i.value) && 'placeholder-tag inline-block text-base')}>{i.value}</p>
          </div>
        ))}
      </div>
    </section>
  )
}

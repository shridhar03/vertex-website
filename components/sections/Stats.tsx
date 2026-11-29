import { Counter } from '@/components/motion/Counter'

const stats = ['[STUDENTS TRAINED]', '[PROJECTS BUILT]', '[YEARS TEACHING]']

export function Stats() {
  return (
    <dl className="mt-12 grid gap-4 sm:grid-cols-3">
      {stats.map((label) => (
        <div key={label} className="rounded-[var(--card-radius)] border border-border bg-card p-6">
          <dd className="font-display text-4xl font-semibold"><Counter value="[ADD REAL STAT]" /></dd>
          <dt className="mt-3 text-sm text-muted-foreground"><span className="placeholder-tag">{label}</span></dt>
        </div>
      ))}
    </dl>
  )
}

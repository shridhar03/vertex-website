import type { Course } from '@/content/courses'
import { site } from '@/content/site'
import { cn } from '@/lib/utils'

const inr = (n: number) => `₹${n.toLocaleString('en-IN')}`

/** Marketing tags: badge, UGC NET professor, price, certificate and launch offer. */
export function CourseTags({ course, className }: { course: Course; className?: string }) {
  const tags = [
    ...(course.badge ? [course.badge] : []),
    'UGC NET Qualified Professor',
    `Only ${inr(course.pricing.price)}`,
    'Certificate included',
    `First ${site.launchOffer.seats} admissions ${inr(course.pricing.price - site.launchOffer.amount)}`,
  ]
  return (
    <ul className={cn('flex flex-wrap gap-2', className)} aria-label="Highlights">
      {tags.map((t, i) => (
        <li key={t}
          className={cn('rounded-full border px-3 py-1 text-xs font-semibold uppercase tracking-wider',
            i === 0 || t.startsWith('Only') ? 'border-transparent bg-[var(--button-primary-bg)] text-[var(--button-primary-fg)]' : 'border-primary/60 bg-primary/10 text-brand')}>
          {t}
        </li>
      ))}
    </ul>
  )
}

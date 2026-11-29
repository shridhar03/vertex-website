import type { Course } from '@/content/courses'

export function Tools({ course }: { course: Course }) {
  return (
    <section aria-labelledby="tools-h" className="container-v section-v">
      <h2 id="tools-h" className="text-h2 font-display uppercase">Tools you&rsquo;ll master</h2>
      <ul className="mt-8 flex flex-wrap gap-3">
        {course.tools.map((t) => (
          <li key={t} className="rounded-full border border-border bg-card px-4 py-2 font-mono text-sm">{t}</li>
        ))}
      </ul>
    </section>
  )
}

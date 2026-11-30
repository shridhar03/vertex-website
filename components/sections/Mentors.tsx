import { Reveal } from '@/components/motion/Reveal'
import { SplitReveal } from '@/components/motion/SplitReveal'
import { EducatorCard } from '@/components/shared/EducatorProfile'

export function Mentors() {
  return (
    <section aria-labelledby="mentors-title" className="container-v section-v">
      <div id="mentors-title"><SplitReveal text="Learn from your educator" className="font-display uppercase text-3xl md:text-5xl" /></div>
      <Reveal className="mt-10">
        <EducatorCard />
      </Reveal>
      <Reveal className="mt-6">
        <figure className="rounded-[var(--card-radius)] border border-dashed border-border-strong bg-card p-6 md:p-8">
          <blockquote className="text-lg"><span className="placeholder-tag">[ADD REAL TESTIMONIAL]</span></blockquote>
          <figcaption className="mt-3 text-sm text-muted-foreground"><span className="placeholder-tag">[STUDENT NAME, COURSE]</span></figcaption>
        </figure>
      </Reveal>
    </section>
  )
}

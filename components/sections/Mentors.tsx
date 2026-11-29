import { Reveal } from '@/components/motion/Reveal'
import { SplitReveal } from '@/components/motion/SplitReveal'

export function Mentors() {
  return (
    <section aria-labelledby="mentors-title" className="container-v section-v">
      <div id="mentors-title"><SplitReveal text="Learn from mentors" className="font-display text-3xl font-semibold md:text-5xl" /></div>
      <ul className="mt-10 grid gap-4 md:grid-cols-3">
        {[0, 1, 2].map((i) => (
          <Reveal as="li" key={i} delay={i * 80}>
            <div className="h-full rounded-[var(--card-radius)] border border-border bg-card p-6">
              <div aria-hidden className="grid size-16 place-items-center rounded-full border border-border-strong bg-muted font-display text-2xl text-muted-foreground">?</div>
              <h3 className="mt-4 text-lg font-semibold"><span className="placeholder-tag">[MENTOR NAME]</span></h3>
              <p className="mt-2 text-sm"><span className="placeholder-tag">[ROLE / EXPERIENCE]</span></p>
              <p className="mt-3 text-xs text-muted-foreground">Add real mentor photos and details before launch.</p>
            </div>
          </Reveal>
        ))}
      </ul>
      <Reveal className="mt-6">
        <figure className="rounded-[var(--card-radius)] border border-dashed border-border-strong bg-card p-6 md:p-8">
          <blockquote className="text-lg"><span className="placeholder-tag">[ADD REAL TESTIMONIAL]</span></blockquote>
          <figcaption className="mt-3 text-sm text-muted-foreground"><span className="placeholder-tag">[STUDENT NAME, COURSE]</span></figcaption>
        </figure>
      </Reveal>
    </section>
  )
}

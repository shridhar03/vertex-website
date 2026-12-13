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
    </section>
  )
}

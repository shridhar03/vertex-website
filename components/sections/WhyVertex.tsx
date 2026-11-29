import { GitPullRequest, Layers, MapPin, Rocket } from 'lucide-react'
import { Reveal } from '@/components/motion/Reveal'
import { T } from '@/components/providers/lang'
import { Stats } from './Stats'

const pillars = [
  { icon: Rocket, title: 'Project-first', text: 'You learn by building: 2 mini projects, 1 major project and a live project.' },
  { icon: Layers, title: 'Full stack, end to end', text: 'Frontend, API, database and deploy. You see how every part connects.' },
  { icon: GitPullRequest, title: 'Team experience', text: 'Use Git branches, pull requests, code reviews and stand-ups, like a real team.' },
  { icon: MapPin, title: 'Local and personal', text: 'Learn at our Satara campus with small batches [CONFIRM] and mentors who know your name.' },
]

export function WhyVertex() {
  return (
    <section aria-labelledby="why-title" className="container-v section-v">
      <Reveal><h2 id="why-title" className="font-display text-3xl font-semibold md:text-5xl"><T k="home.whyTitle" /></h2></Reveal>
      <ul className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {pillars.map((p, i) => (
          <Reveal as="li" key={p.title} delay={i * 80}>
            <div className="h-full rounded-[var(--card-radius)] border border-border bg-card p-6 shadow-[var(--shadow-card)]">
              <p.icon aria-hidden className="size-7 text-[var(--color-signal-text)]" />
              <h3 className="mt-4 text-xl font-semibold">{p.title}</h3>
              <p className="mt-2 text-sm text-muted-foreground">{p.text}</p>
            </div>
          </Reveal>
        ))}
      </ul>
      <Stats />
    </section>
  )
}

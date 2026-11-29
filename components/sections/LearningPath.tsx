import { Reveal } from '@/components/motion/Reveal'
import { T } from '@/components/providers/lang'

const steps = [
  { n: '01', title: 'Learn', text: 'Start from the basics. Short lessons, daily practice, no experience needed.' },
  { n: '02', title: 'Build', text: 'Turn each skill into a working project you can show.' },
  { n: '03', title: 'Ship', text: 'Deploy your major project to the internet and share the link.' },
  { n: '04', title: 'Get hired', text: 'Prepare your portfolio, resume and interviews.' },
]

export function LearningPath() {
  return (
    <section aria-labelledby="path-title" className="container-v section-v">
      <Reveal><h2 id="path-title" className="font-display text-3xl font-semibold md:text-5xl"><T k="home.pathTitle" /></h2></Reveal>
      <ol className="mt-10 grid gap-4 md:grid-cols-4">
        {steps.map((s, i) => (
          <Reveal as="li" key={s.n} delay={i * 80}>
            <div className="relative h-full rounded-[var(--card-radius)] border border-border bg-card p-6">
              <span className="font-mono text-sm text-[var(--color-signal-text)]">{s.n}</span>
              <h3 className="mt-3 text-2xl font-semibold">{s.title}</h3>
              <p className="mt-2 text-sm text-muted-foreground">{s.text}</p>
            </div>
          </Reveal>
        ))}
      </ol>
    </section>
  )
}

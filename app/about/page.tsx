import type { Metadata } from 'next'
import Link from 'next/link'
import { site } from '@/content/site'
import { Button } from '@/components/ui/button'
import { SceneSetter } from '@/components/course/SceneSetter'
import { Reveal } from '@/components/motion/Reveal'
import { EducatorProfile } from '@/components/shared/EducatorProfile'

export const metadata: Metadata = {
  title: 'About Vertex Technologies | Computer Institute in Satara',
  description: 'Vertex Technologies is a technical institute of computer science in Satara with practical, project-first training in Python and Java Full Stack.',
  alternates: { canonical: '/about' },
}

const Ph = ({ children }: { children: string }) => <span className="placeholder-tag">{children}</span>

const steps = [
  ['Learn', 'Core concepts taught step by step, starting from the basics.'],
  ['Build', 'Two mini projects and a major project to apply every module.'],
  ['Ship', 'Deploy your work to the internet and work in a team on a live project.'],
  ['Get hired', 'Build a portfolio and interview confidence to apply for developer roles.'],
]

export default function AboutPage() {
  return (
    <>
      <SceneSetter id="calm" />
      <section className="container-v pt-28 pb-12 md:pt-36">
        <h1 className="font-display uppercase text-h1">About Vertex Technologies</h1>
        <p className="mt-6 max-w-2xl text-lg text-muted-foreground">
          A technical institute of computer science in Satara that takes students from their first line of code to a deployed, team-built product.
        </p>
      </section>

      <section aria-labelledby="story-h" className="container-v section-v">
        <h2 id="story-h" className="text-h2 font-display uppercase">Our story</h2>
        <p className="mt-4 max-w-3xl text-muted-foreground">
          Our promise is practical, project-first training: 2 mini projects, 1 major project and live-project experience, taught locally in Satara.
        </p>
        <p className="mt-4"><Ph>[ADD FOUNDING YEAR AND STORY]</Ph></p>
      </section>

      <section aria-labelledby="campus-h" className="container-v section-v">
        <h2 id="campus-h" className="text-h2 font-display uppercase">Satara campus</h2>
        <p className="mt-4 text-muted-foreground">{site.address}, {site.locality} {site.postalCode}, {site.region}</p>
        <div className="mt-8 grid gap-4 md:grid-cols-2">
          {[0, 1].map((i) => (
            <div key={i} className="grid aspect-[4/3] place-items-center rounded-[var(--card-radius)] border border-dashed border-border-strong bg-card">
              <span className="placeholder-tag">[ADD CAMPUS PHOTO]</span>
            </div>
          ))}
        </div>
      </section>

      <section aria-labelledby="lab-h" className="container-v section-v">
        <h2 id="lab-h" className="text-h2 font-display uppercase">Lab facilities</h2>
        <ul className="mt-8 grid gap-3 md:grid-cols-2">
          <li className="rounded-[var(--card-radius)] border border-border bg-card p-4">Hands-on lab sessions</li>
          <li className="rounded-[var(--card-radius)] border border-border bg-card p-4">Project work in teams</li>
          <li className="rounded-[var(--card-radius)] border border-border bg-card p-4">Number of systems: <Ph>[NUMBER OF SYSTEMS]</Ph></li>
          <li className="rounded-[var(--card-radius)] border border-border bg-card p-4">Lab specifications: <Ph>[LAB SPECS]</Ph></li>
        </ul>
      </section>

      <EducatorProfile />

      <section aria-labelledby="teach-h" className="container-v section-v">
        <h2 id="teach-h" className="text-h2 font-display uppercase">How we teach</h2>
        <ol className="mt-8 grid gap-4 md:grid-cols-4">
          {steps.map(([t, d], i) => (
            <Reveal key={t} as="li" delay={i * 80}>
              <div className="h-full rounded-[var(--card-radius)] border border-border bg-card p-5">
                <p className="eyebrow">{String(i + 1).padStart(2, '0')}</p>
                <h3 className="mt-2 text-xl font-semibold">{t}</h3>
                <p className="mt-2 text-sm text-muted-foreground">{d}</p>
              </div>
            </Reveal>
          ))}
        </ol>
      </section>

      <section aria-labelledby="about-cta-h" className="container-v section-v">
        <div className="glass rounded-[var(--card-radius)] p-8 text-center md:p-14">
          <h2 id="about-cta-h" className="text-h2 font-display uppercase">Visit us or send an enquiry</h2>
          <div className="mt-8 flex justify-center">
            <Button asChild size="lg"><Link href="/contact#enquire">Enquire Now</Link></Button>
          </div>
        </div>
      </section>
    </>
  )
}

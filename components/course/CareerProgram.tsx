import { Check } from 'lucide-react'
import type { Course } from '@/content/courses'
import { competitions, ecosystem, ecosystemLine, inclusions, sharedPillars, technicalExtras, tracks } from '@/content/career'
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion'
import { cn } from '@/lib/utils'

const inr = (n: number) => `₹${n.toLocaleString('en-IN')}`
/** "3 months" → "3-month" for use as an adjective. */
const asAdjective = (d: string) => d.replace(/^(\d+)\s+months?$/, '$1-month')

function CheckList({ items, accent, cols = true }: { items: readonly string[]; accent: string; cols?: boolean }) {
  return (
    <ul className={cn('grid gap-2', cols && 'sm:grid-cols-2')}>
      {items.map((i) => (
        <li key={i} className="flex items-start gap-2.5">
          <Check aria-hidden className={cn('mt-1 size-4 shrink-0', accent)} />
          <span>{i}</span>
        </li>
      ))}
    </ul>
  )
}

/** Career Accelerator Program: six pillars, a three-month journey and what the fee includes. */
export function CareerProgram({ course }: { course: Course }) {
  const track = tracks[course.slug]
  const accent = course.accent === 'python' ? 'text-python' : 'text-java'
  const { monthly, months } = course.pricing
  const card = 'rounded-[var(--card-radius)] border border-border bg-card p-6 shadow-[var(--shadow-card)]'

  return (
    <section aria-labelledby="career-h" className="container-v section-v">
      <p className={cn('eyebrow', accent)}>{asAdjective(course.duration)} career program</p>
      <h2 id="career-h" className="mt-3 max-w-4xl text-h2 font-display uppercase">{track.programName}</h2>
      <p className="mt-4 max-w-2xl text-lg text-muted-foreground">
        Technical skills + career guidance + industry exposure + placement preparation. More than a coding course: a complete
        career development and industry-readiness program.
      </p>
      <p className="mt-4 font-heading text-xl">
        {inr(monthly * months)} <span className="text-base text-muted-foreground">({inr(monthly)}/month × {months} months)</span>
      </p>

      {/* Ecosystem */}
      <ul className="mt-10 grid gap-3 sm:grid-cols-2 lg:grid-cols-5" aria-label="The Vertex career ecosystem">
        {ecosystem.map((e) => (
          <li key={e.word} className={cn(card, 'p-5')}>
            <p className="font-display text-3xl uppercase text-primary">{e.word}</p>
            <p className="mt-2 text-sm text-muted-foreground">{e.text}</p>
          </li>
        ))}
      </ul>
      <p className="mt-4 font-heading text-lg">{ecosystemLine}</p>

      {/* Pillars */}
      <h3 className="mt-16 font-heading text-2xl md:text-3xl">Six development pillars</h3>
      <div className={cn(card, 'mt-6')}>
        <p className="eyebrow">Pillar 1</p>
        <h4 className="mt-2 font-heading text-xl">Technical development program</h4>
        <div className="mt-5 grid gap-8 md:grid-cols-2">
          <div>
            <p className="mb-3 text-sm font-medium text-muted-foreground">Full stack development training</p>
            <CheckList items={track.technical} accent={accent} cols={false} />
          </div>
          <div>
            <p className="mb-3 text-sm font-medium text-muted-foreground">Additional technical benefits</p>
            <CheckList items={technicalExtras} accent={accent} cols={false} />
          </div>
        </div>
      </div>
      <Accordion type="multiple" className="mt-4 rounded-[var(--card-radius)] border border-border bg-card px-6">
        {sharedPillars.map((p, i) => (
          <AccordionItem key={p.id} value={p.id}>
            <AccordionTrigger>
              <span>
                <span className="eyebrow mr-3">Pillar {i + 2}</span>
                {p.title}
              </span>
            </AccordionTrigger>
            <AccordionContent>
              <p className="mb-4 text-muted-foreground">{p.summary}</p>
              <CheckList items={p.items} accent={accent} />
              {p.note && <p className="mt-4 rounded-md border border-border-strong px-4 py-3 text-sm">{p.note}</p>}
              {p.id === 'compete' && (
                <table className="mt-6 w-full text-left text-sm">
                  <caption className="sr-only">Competition calendar</caption>
                  <thead>
                    <tr className="border-b border-border text-muted-foreground">
                      <th scope="col" className="py-2 font-medium">Activity</th>
                      <th scope="col" className="py-2 font-medium">How often</th>
                    </tr>
                  </thead>
                  <tbody>
                    {competitions.map((c) => (
                      <tr key={c.activity} className="border-b border-border/60">
                        <td className="py-2 pr-4">{c.activity}</td>
                        <td className="py-2 text-muted-foreground">{c.frequency}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
              {p.id === 'portfolio' && (
                <div className="mt-6">
                  <p className="mb-3 text-sm font-medium text-muted-foreground">Possible capstone projects</p>
                  <ul className="flex flex-wrap gap-2">
                    {track.capstones.map((c) => (
                      <li key={c} className="rounded-full border border-border-strong px-3 py-1 text-sm">{c}</li>
                    ))}
                  </ul>
                </div>
              )}
            </AccordionContent>
          </AccordionItem>
        ))}
      </Accordion>

      {/* Journey */}
      <h3 className="mt-16 font-heading text-2xl md:text-3xl">Your {asAdjective(course.duration)} journey</h3>
      <ol className="mt-6 grid gap-4 md:grid-cols-3">
        {track.journey.map((m) => (
          <li key={m.month} className={card}>
            <p className={cn('eyebrow', accent)}>{m.month}</p>
            <h4 className="mt-2 font-heading text-xl">{m.title}</h4>
            <div className="mt-4">
              <CheckList items={m.items} accent={accent} cols={false} />
            </div>
          </li>
        ))}
      </ol>

      {/* Inclusions */}
      <h3 className="mt-16 font-heading text-2xl md:text-3xl">Included in your course fee</h3>
      <div className={cn(card, 'mt-6 p-0 overflow-hidden')}>
        <table className="w-full text-left text-sm md:text-base">
          <caption className="sr-only">Benefits included in the course fee</caption>
          <thead>
            <tr className="border-b border-border text-muted-foreground">
              <th scope="col" className="px-5 py-3 font-medium">Benefit</th>
              <th scope="col" className="px-5 py-3 font-medium">Inclusion</th>
            </tr>
          </thead>
          <tbody>
            {inclusions.map((r) => (
              <tr key={r.benefit} className="border-b border-border/60 last:border-0">
                <td className="px-5 py-3">{r.benefit}</td>
                <td className="px-5 py-3 font-medium">{r.inclusion}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="mt-3 text-sm text-muted-foreground">
        Extra one-to-one mentoring beyond the included sessions, additional project development and external event costs are
        priced separately.
      </p>
    </section>
  )
}

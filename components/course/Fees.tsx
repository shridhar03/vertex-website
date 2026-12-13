import type { Course } from '@/content/courses'
import { site } from '@/content/site'
import { buildWhatsAppLink } from '@/lib/enquiry/whatsapp'
import { Button } from '@/components/ui/button'
import { WhatsAppIcon } from '@/components/layout/WhatsAppIcon'

const inr = (n: number) => `₹${n.toLocaleString('en-IN')}`

export function Fees({ course }: { course: Course }) {
  const { price } = course.pricing
  const offer = site.launchOffer
  const includes = [
    `Complete ${course.duration} course: ${course.modules.length} modules from basics to deployment`,
    `${course.projects.length} hands-on projects, including a live project for your portfolio`,
    'Career Accelerator Program: resume, mock interviews, aptitude and placement preparation',
    'Free access to Vertex Tech School: notes, tests, interview Q&A and coding practice',
    'Course completion certificate',
  ]
  return (
    <section aria-labelledby="fees-h" className="container-v section-v">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <h2 id="fees-h" className="text-h2 font-display uppercase">Fees</h2>
        <p className="rounded-full border border-primary/60 bg-primary/10 px-4 py-2 text-sm font-medium text-foreground">
          Launch offer: <span className="text-brand">{offer.text}</span>
        </p>
      </div>
      <div className="mt-8 grid gap-4 md:grid-cols-[1fr_1.4fr]">
        <div className="relative rounded-[var(--card-radius)] border border-primary/70 bg-card p-6 shadow-[var(--shadow-card)] md:p-8">
          <p className="eyebrow">Complete course</p>
          <p className="mt-3 font-display text-5xl uppercase md:text-6xl">{inr(price)}</p>
          <p className="mt-3 font-medium">Learn from a UGC NET Qualified Professor. Only {inr(price)}.</p>
          <p className="mt-3 text-muted-foreground">One fee for the whole {course.duration}, certificate included.</p>
          <p className="mt-4 text-sm font-medium text-foreground">
            First {offer.seats} admissions pay <span className="text-brand">{inr(price - offer.amount)}</span>
          </p>
        </div>
        <div className="rounded-[var(--card-radius)] border border-border bg-card p-6 shadow-[var(--shadow-card)] md:p-8">
          <p className="eyebrow">What you get for {inr(price)}</p>
          <ul className="mt-4 grid gap-3">
            {includes.map((t) => (
              <li key={t} className="flex gap-3"><span aria-hidden className="text-brand">✓</span><span>{t}</span></li>
            ))}
          </ul>
        </div>
      </div>
      <div className="mt-6">
        <Button asChild variant="whatsapp" size="lg">
          <a href={buildWhatsAppLink(site.whatsapp, { course: course.accent })} target="_blank" rel="noopener noreferrer">
            <WhatsAppIcon /> Ask about fees
          </a>
        </Button>
      </div>
    </section>
  )
}

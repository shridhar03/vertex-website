import { site } from '@/content/site'
import Link from 'next/link'
import { ViewTransition } from 'react'
import { ArrowRight } from 'lucide-react'
import { Reveal } from '@/components/motion/Reveal'
import { TiltCard } from '@/components/motion/TiltCard'
import { Button } from '@/components/ui/button'
import { copy } from '@/content/copy'
import { courseList } from '@/content/courses'
import { cn } from '@/lib/utils'

export function CourseCards() {
  return (
    <section id="courses" aria-labelledby="courses-title" className="container-v section-v">
      <Reveal><h2 id="courses-title" className="font-display uppercase text-3xl md:text-5xl">{copy['home.coursesTitle']}</h2></Reveal>
      <ul className="mt-10 grid gap-6 md:grid-cols-2">
        {courseList.map((c, i) => (
          <Reveal as="li" key={c.slug} delay={i * 100}>
            <TiltCard className="h-full rounded-[var(--card-radius)]">
              <div className="flex h-full min-w-0 flex-col rounded-[var(--card-radius)] border border-border bg-card p-6 shadow-[var(--shadow-card)] md:p-8">
                <ViewTransition name={`course-${c.slug}`} share="morph" default="none">
                  <div>
                    {c.badge && <span className="mb-3 inline-flex rounded-full border border-primary/60 bg-primary/10 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-brand">{c.badge}</span>}
                    <p className={cn('eyebrow', c.accent === 'python' ? 'text-python' : 'text-java')}>{c.kicker}</p>
                    <h3 className={cn('mt-3 font-heading text-3xl font-semibold', c.accent === 'python' ? 'text-python' : 'text-java')}>{c.shortTitle}</h3>
                  </div>
                </ViewTransition>
                <p className="mt-4 text-muted-foreground">{c.heroLine}</p>
                <p className="mt-4 font-heading text-lg">
                  Learn from a UGC NET Qualified Professor. <span className="text-brand">Only ₹{c.pricing.price.toLocaleString('en-IN')}</span>
                </p>
                <p className="mt-1 text-sm text-muted-foreground">
                  Course completion certificate included · First {site.launchOffer.seats} admissions pay ₹{(c.pricing.price - site.launchOffer.amount).toLocaleString('en-IN')}
                </p>
                <ul className="mt-5 space-y-2 text-sm">
                  {c.outcomes.slice(0, 3).map((o) => (
                    <li key={o} className="flex gap-2"><span aria-hidden className={c.accent === 'python' ? 'text-python' : 'text-java'}>→</span><span className="min-w-0">{o}</span></li>
                  ))}
                </ul>
                <p className="mt-5 font-mono text-xs text-muted-foreground">{c.modules.length} modules</p>
                <div className="mt-6 pt-2">
                  <Button asChild variant="ghost">
                    <Link href={`/courses/${c.slug}`}>{copy['cta.viewCourse']} <ArrowRight aria-hidden /><span className="sr-only"> {c.shortTitle}</span></Link>
                  </Button>
                </div>
              </div>
            </TiltCard>
          </Reveal>
        ))}
      </ul>
    </section>
  )
}

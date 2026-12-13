'use client'
import { ViewTransition } from 'react'
import Link from 'next/link'
import type { Course } from '@/content/courses'
import { site, isPlaceholder } from '@/content/site'
import { buildWhatsAppLink } from '@/lib/enquiry/whatsapp'
import { useScene } from '@/lib/three/scene-store'
import { Button } from '@/components/ui/button'
import { Magnetic } from '@/components/motion/Magnetic'
import { WhatsAppIcon } from '@/components/layout/WhatsAppIcon'
import { copy } from '@/content/copy'
import { cn } from '@/lib/utils'

export function Fact({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <dt className="eyebrow">{label}</dt>
      <dd className={cn('mt-1 text-lg font-medium', isPlaceholder(value) && 'placeholder-tag inline-block text-base')}>{value}</dd>
    </div>
  )
}

export function CourseHero({ course }: { course: Course }) {
  useScene(course.accent)
  const accentText = course.accent === 'python' ? 'text-python' : 'text-java'
  return (
    <section className="container-v pt-28 pb-16 md:pt-36 md:pb-24">
      {course.badge && <span className="mb-3 inline-flex rounded-full border border-primary/60 bg-primary/10 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-brand">{course.badge}</span>}
      <p className={cn('eyebrow', accentText)}>{course.kicker}</p>
      <ViewTransition name={`course-${course.slug}`} share="morph" default="none">
        <h1 className="mt-4 max-w-4xl font-display uppercase text-h1">{course.title}</h1>
      </ViewTransition>
      <p className="mt-6 max-w-2xl text-lg text-muted-foreground">{course.heroLine}</p>
      <p className="mt-4 font-heading text-xl">
        Learn from a UGC NET Qualified Professor. <span className="text-brand">Only ₹{course.pricing.price.toLocaleString('en-IN')}</span>
      </p>
      <div className="mt-8 flex flex-wrap gap-3">
        <Magnetic>
          <Button asChild size="lg">
            <Link href={`/contact?course=${course.accent}#enquire`}>{copy['cta.enquire']}</Link>
          </Button>
        </Magnetic>
        <Button asChild size="lg" variant="whatsapp">
          <a href={buildWhatsAppLink(site.whatsapp, { course: course.accent })} target="_blank" rel="noopener noreferrer">
            <WhatsAppIcon /> {copy['cta.whatsapp']}
          </a>
        </Button>
      </div>
      <p className="mt-6 inline-flex rounded-full border border-primary/60 bg-primary/10 px-4 py-2 text-sm font-medium">
        Launch offer:&nbsp;<span className="text-brand">{site.launchOffer.text}</span>
      </p>
      <dl className="mt-10 grid gap-6 border-t border-border pt-6 sm:grid-cols-2 lg:grid-cols-4">
        <Fact label="Duration" value={course.duration} />
        <Fact label="Course fee" value={`₹${course.pricing.price.toLocaleString('en-IN')}`} />
        <Fact label="Batches" value={course.batches} />
        <Fact label="Mode" value={course.mode} />
      </dl>
    </section>
  )
}

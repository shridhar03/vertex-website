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
import { T } from '@/components/providers/lang'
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
      <p className={cn('eyebrow', accentText)}>{course.kicker}</p>
      <ViewTransition name={`course-${course.slug}`} share="morph" default="none">
        <h1 className="mt-4 max-w-4xl font-display text-h1">{course.title}</h1>
      </ViewTransition>
      <p className="mt-6 max-w-2xl text-lg text-muted-foreground">{course.heroLine}</p>
      <div className="mt-8 flex flex-wrap gap-3">
        <Magnetic>
          <Button asChild size="lg">
            <Link href={`/contact?course=${course.accent}#enquire`}><T k="cta.enquire" /></Link>
          </Button>
        </Magnetic>
        <Button asChild size="lg" variant="whatsapp">
          <a href={buildWhatsAppLink(site.whatsapp, { course: course.accent })} target="_blank" rel="noopener noreferrer">
            <WhatsAppIcon /> <T k="cta.whatsapp" />
          </a>
        </Button>
      </div>
      <dl className="mt-12 grid gap-6 border-t border-border pt-6 sm:grid-cols-3">
        <Fact label="Duration" value={course.duration} />
        <Fact label="Batches" value={course.batches} />
        <Fact label="Mode" value={course.mode} />
      </dl>
    </section>
  )
}

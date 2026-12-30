import { ArrowUpRight, BriefcaseBusiness, FileText } from 'lucide-react'
import { educator } from '@/content/educator'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'

const base = process.env.NEXT_PUBLIC_BASE_PATH ?? ''

function Photo({ className }: { className?: string }) {
  return (
    <picture>
      <source srcSet={`${base}${educator.photo}.webp`} type="image/webp" />
      {/* eslint-disable-next-line @next/next/no-img-element -- plain <img> keeps the GitHub Pages base path simple */}
      <img
        src={`${base}${educator.photo}.jpg`}
        alt={`Portrait of ${educator.name}`}
        width={540}
        height={675}
        loading="lazy"
        decoding="async"
        className={cn('h-full w-full rounded-[var(--card-radius)] object-cover object-top', className)}
      />
    </picture>
  )
}

/** Wide photo of the educator speaking at an event. */
export function SpeakingPhoto({ className, sizes = '(min-width: 1024px) 64rem, 100vw' }: { className?: string; sizes?: string }) {
  const p = educator.speakingPhoto
  return (
    <picture>
      <source srcSet={`${base}${p.src}.webp`} type="image/webp" sizes={sizes} />
      <img
        src={`${base}${p.src}.jpg`}
        alt={p.alt}
        width={p.width}
        height={p.height}
        loading="lazy"
        decoding="async"
        className={cn('h-full w-full object-cover', className)}
      />
    </picture>
  )
}

export function EducatorLinks({ size = 'lg' }: { size?: 'lg' | 'md' }) {
  return (
    <div className="flex flex-wrap gap-3">
      <Button asChild size={size}>
        <a href={educator.portfolio} target="_blank" rel="noopener noreferrer">
          View portfolio <ArrowUpRight aria-hidden />
        </a>
      </Button>
      <Button asChild size={size} variant="ghost">
        <a href={educator.resume} target="_blank" rel="noopener noreferrer">
          <FileText aria-hidden /> Resume (PDF)
        </a>
      </Button>
      <Button asChild size={size} variant="ghost">
        <a href={educator.linkedin} target="_blank" rel="noopener noreferrer">
          <BriefcaseBusiness aria-hidden /> LinkedIn
        </a>
      </Button>
    </div>
  )
}

/** Full educator profile for the About page. */
export function EducatorProfile() {
  const card = 'rounded-[var(--card-radius)] border border-border bg-card p-6'
  return (
    <section id="educator" aria-labelledby="educator-h" className="container-v section-v scroll-mt-24">
      <p className="eyebrow">Meet our founder · Vertex Technologies, Satara</p>
      <h2 id="educator-h" className="mt-3 text-h2 font-display uppercase">{educator.name}</h2>
      <div className="mt-10 grid gap-8 md:grid-cols-[minmax(0,20rem)_1fr]">
        <div className="mx-auto aspect-[4/5] w-full max-w-xs md:max-w-none">
          <Photo />
        </div>
        <div>
          <p className="font-heading text-xl">{educator.role}</p>
          <p className="mt-3 max-w-2xl text-lg text-muted-foreground">{educator.summary}</p>
          <dl className="mt-6 grid gap-3 sm:grid-cols-3">
            {educator.highlights.map((h) => (
              <div key={h.label} className={cn(card, 'p-4')}>
                <dt className="eyebrow">{h.label}</dt>
                <dd className="mt-2 text-sm">{h.value}</dd>
              </div>
            ))}
          </dl>
          <div className="mt-6"><EducatorLinks /></div>
        </div>
      </div>
      <figure className="mt-10 overflow-hidden rounded-[var(--card-radius)] border border-border bg-card">
        <div className="aspect-[16/9] md:aspect-[21/9]"><SpeakingPhoto className="object-[60%_35%]" /></div>
        <figcaption className="px-6 py-4 text-sm text-muted-foreground">{educator.name} speaking at a technology event.</figcaption>
      </figure>
      <div className="mt-8 grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <div className={card}>
          <h3 className="font-heading text-lg">Education</h3>
          <ul className="mt-3 space-y-3 text-sm">
            {educator.education.map((e) => (
              <li key={e.degree}><span className="font-medium">{e.degree}</span>, {e.school}<br /><span className="text-muted-foreground">{e.period}</span></li>
            ))}
          </ul>
        </div>
        <div className={card}>
          <h3 className="font-heading text-lg">Certifications</h3>
          <ul className="mt-3 space-y-2 text-sm">{educator.certifications.map((c) => <li key={c}>{c}</li>)}</ul>
        </div>
        <div className={card}>
          <h3 className="font-heading text-lg">Skills</h3>
          <ul className="mt-3 space-y-2 text-sm">{educator.skills.map((c) => <li key={c}>{c}</li>)}</ul>
        </div>
        <div className={card}>
          <h3 className="font-heading text-lg">Leadership</h3>
          <ul className="mt-3 space-y-2 text-sm">{educator.leadership.map((c) => <li key={c}>{c}</li>)}</ul>
        </div>
      </div>
    </section>
  )
}

/** Compact educator card for the home page. */
export function EducatorCard() {
  return (
    <div className="overflow-hidden rounded-[var(--card-radius)] border border-border bg-card">
      <div className="aspect-[16/9] border-b border-border md:aspect-[5/2]"><SpeakingPhoto className="object-[60%_35%]" /></div>
      <div className="grid gap-6 p-6 sm:grid-cols-[10rem_1fr] md:p-8">
        <div className="aspect-[4/5] w-40"><Photo /></div>
        <div>
          <p className="eyebrow">Your educator</p>
          <h3 className="mt-2 font-heading text-2xl md:text-3xl">{educator.name}</h3>
          <p className="mt-1 text-muted-foreground">{educator.role}</p>
          <ul className="mt-4 space-y-1.5 text-sm">
            {educator.highlights.map((h) => (
              <li key={h.label}><span className="font-medium">{h.label}:</span> {h.value}</li>
            ))}
          </ul>
          <div className="mt-5"><EducatorLinks size="md" /></div>
        </div>
      </div>
    </div>
  )
}

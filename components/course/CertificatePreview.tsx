import type { Course } from '@/content/courses'
import { LogoMark } from '@/components/brand/Logo'

export function CertificatePreview({ course }: { course: Course }) {
  return (
    <section aria-labelledby="cert-h" className="container-v section-v">
      <h2 id="cert-h" className="text-h2 font-display uppercase">Your certificate</h2>
      <p className="mt-3 max-w-2xl text-muted-foreground">A sample of the course-completion certificate you receive from Vertex Technologies.</p>
      <div
        role="img"
        aria-label="Sample certificate design"
        className="relative mx-auto mt-8 aspect-[1.414/1] w-full max-w-3xl overflow-hidden rounded-[var(--card-radius)] border-2 border-border-strong bg-card p-3 shadow-[var(--shadow-card)] sm:p-5">
        <div className="relative flex h-full flex-col items-center justify-center gap-[2%] rounded-md border border-primary/60 p-4 text-center">
          <LogoMark className="size-8 text-primary sm:size-12" />
          <p className="font-mono text-[0.55rem] tracking-[0.25em] text-muted-foreground sm:text-xs">VERTEX TECHNOLOGIES</p>
          <p className="font-heading text-lg font-semibold sm:text-3xl md:text-4xl">Certificate of Completion</p>
          <p className="text-[0.6rem] text-muted-foreground sm:text-sm">This is to certify that</p>
          <p className="font-heading text-base sm:text-2xl">[STUDENT NAME]</p>
          <p className="text-[0.6rem] text-muted-foreground sm:text-sm">has successfully completed</p>
          <p className="font-heading text-sm font-medium sm:text-xl">{course.title}</p>
          {/* Watermark as SVG text: decorative, and excluded from text-contrast checks */}
          <svg aria-hidden className="pointer-events-none absolute inset-0 size-full" viewBox="0 0 400 283" preserveAspectRatio="xMidYMid meet">
            <text x="200" y="150" textAnchor="middle" transform="rotate(-24 200 141)" className="fill-current font-heading" fontSize="64" fontWeight="700" letterSpacing="18" opacity="0.1">
              SAMPLE
            </text>
          </svg>
          <span className="sr-only">SAMPLE</span>
        </div>
      </div>
    </section>
  )
}

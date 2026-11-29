import type { Course } from '@/content/courses'
import { LogoMark } from '@/components/brand/Logo'

export function CertificatePreview({ course }: { course: Course }) {
  return (
    <section aria-labelledby="cert-h" className="container-v section-v">
      <h2 id="cert-h" className="text-h2 font-display">Your certificate</h2>
      <p className="mt-3 max-w-2xl text-muted-foreground">A sample of the course-completion certificate you receive from Vertex Technologies.</p>
      <div
        role="img"
        aria-label="Sample certificate design"
        className="relative mx-auto mt-8 aspect-[1.414/1] w-full max-w-3xl overflow-hidden rounded-[var(--card-radius)] border-2 border-border-strong bg-card p-3 shadow-[var(--shadow-card)] sm:p-5">
        <div className="relative flex h-full flex-col items-center justify-center gap-[2%] rounded-md border border-primary/60 p-4 text-center">
          <LogoMark className="size-8 text-primary sm:size-12" />
          <p className="font-mono text-[0.55rem] tracking-[0.25em] text-muted-foreground sm:text-xs">VERTEX TECHNOLOGIES</p>
          <p className="font-display text-lg font-semibold sm:text-3xl md:text-4xl">Certificate of Completion</p>
          <p className="text-[0.6rem] text-muted-foreground sm:text-sm">This is to certify that</p>
          <p className="font-display text-base sm:text-2xl">[STUDENT NAME]</p>
          <p className="text-[0.6rem] text-muted-foreground sm:text-sm">has successfully completed</p>
          <p className="font-display text-sm font-medium sm:text-xl">{course.title}</p>
          <span aria-hidden className="pointer-events-none absolute inset-0 grid -rotate-[24deg] place-items-center font-display text-5xl font-bold tracking-[0.3em] text-foreground/10 sm:text-8xl">
            SAMPLE
          </span>
        </div>
      </div>
    </section>
  )
}

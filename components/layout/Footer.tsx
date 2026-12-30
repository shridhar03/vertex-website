import Link from 'next/link'
import { CookieSettingsButton } from '@/components/legal/CookieConsent'
import { Logo } from '@/components/brand/Logo'
import { site } from '@/content/site'
import { courseList } from '@/content/courses'

// Build year, set in next.config.ts. A build-time constant works with and without cacheComponents.
const year = process.env.NEXT_PUBLIC_BUILD_YEAR

export function Footer() {
  return (
    <footer className="relative z-10 border-t border-border bg-[var(--color-bg)] pb-28 pt-16 md:pb-12">
      <div className="container-v grid gap-10 md:grid-cols-[1.4fr_1fr_1fr_1.2fr]">
        <div className="space-y-4">
          <Logo className="h-32" />
          <p className="max-w-xs text-sm text-muted-foreground">{site.legalName}, {site.locality}, {site.region}.</p>
          <p className="font-heading text-lg">{site.tagline}</p>
        </div>
        <div>
          <h2 className="mb-4 font-mono text-xs uppercase tracking-[0.14em] text-muted-foreground">Courses</h2>
          <ul className="space-y-2 text-sm">
            {courseList.map((c) => (
              <li key={c.slug}><Link className="hover:text-brand" href={`/courses/${c.slug}`}>{c.shortTitle}</Link></li>
            ))}
          </ul>
          <h2 className="mb-4 mt-8 font-mono text-xs uppercase tracking-[0.14em] text-muted-foreground">Free brochures</h2>
          <ul className="space-y-2 text-sm">
            {courseList.map((c) => (
              <li key={c.slug}><a className="hover:text-brand" href={`${process.env.NEXT_PUBLIC_BASE_PATH ?? ''}${c.brochure}`} download>{c.shortTitle} (PDF)</a></li>
            ))}
          </ul>
        </div>
        <div>
          <h2 className="mb-4 font-mono text-xs uppercase tracking-[0.14em] text-muted-foreground">Institute</h2>
          <ul className="space-y-2 text-sm">
            <li><Link className="hover:text-brand" href="/about">About &amp; campus</Link></li>
            <li><Link className="hover:text-brand" href="/contact">Admissions</Link></li>
            <li><Link className="hover:text-brand" href="/assessment">Student online test</Link></li>
            <li><Link className="hover:text-brand" href="/privacy">Privacy Policy</Link></li>
            <li><Link className="hover:text-brand" href="/terms">Terms &amp; Conditions</Link></li>
            <li><Link className="hover:text-brand" href="/cookies">Cookie Policy</Link></li>
            <li><Link className="hover:text-brand" href="/refund">Refund Policy</Link></li>
            <li><CookieSettingsButton className="hover:text-brand" /></li>
          </ul>
        </div>
        <div>
          <h2 className="mb-4 font-mono text-xs uppercase tracking-[0.14em] text-muted-foreground">Visit</h2>
          <address className="space-y-2 text-sm not-italic text-muted-foreground">
            <p>{site.address}, {site.locality}, {site.region} {site.postalCode}</p>
            <p>Phone: {site.phone}</p>
            <p>Email: {site.email}</p>
            <p>Hours: {site.days}, {site.hours}</p>
          </address>
        </div>
      </div>
      <div className="container-v mt-12 flex flex-col gap-2 border-t border-border pt-6 text-xs text-muted-foreground sm:flex-row sm:justify-between">
        <p>© {year} {site.name}. All rights reserved. Course material, brochures and videos may not be copied or resold. Tech School lessons adapted from open-source content under the MIT licence.</p>
        <p>Python Full Stack &amp; Java Full Stack courses in Satara</p>
        <p>Designed and developed by {site.name}</p>
      </div>
    </footer>
  )
}

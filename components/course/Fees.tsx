import type { Course } from '@/content/courses'
import { site, isPlaceholder } from '@/content/site'
import { buildWhatsAppLink } from '@/lib/enquiry/whatsapp'
import { Button } from '@/components/ui/button'
import { WhatsAppIcon } from '@/components/layout/WhatsAppIcon'
import { cn } from '@/lib/utils'

export function Fees({ course }: { course: Course }) {
  return (
    <section aria-labelledby="fees-h" className="container-v section-v">
      <div className="flex flex-col gap-6 rounded-[var(--card-radius)] border border-border bg-card p-8 shadow-[var(--shadow-card)] md:flex-row md:items-center md:justify-between">
        <div>
          <h2 id="fees-h" className="text-h2 font-display uppercase">Fees</h2>
          <p className={cn('mt-4 text-2xl font-medium', isPlaceholder(course.fees) && 'placeholder-tag inline-block text-base')}>{course.fees}</p>
          <p className="mt-3 text-muted-foreground">
            Instalment options: <span className="placeholder-tag">[INSTALMENT DETAILS]</span>
          </p>
        </div>
        <Button asChild variant="whatsapp" size="lg">
          <a href={buildWhatsAppLink(site.whatsapp, { course: course.accent })} target="_blank" rel="noopener noreferrer">
            <WhatsAppIcon /> Ask about fees
          </a>
        </Button>
      </div>
    </section>
  )
}

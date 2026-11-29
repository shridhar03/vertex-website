import Link from 'next/link'
import type { Course } from '@/content/courses'
import { site } from '@/content/site'
import { buildWhatsAppLink } from '@/lib/enquiry/whatsapp'
import { Button } from '@/components/ui/button'
import { Magnetic } from '@/components/motion/Magnetic'
import { WhatsAppIcon } from '@/components/layout/WhatsAppIcon'
import { T } from '@/components/providers/lang'

export function ClosingCta({ course }: { course: Course }) {
  return (
    <section aria-labelledby="cta-h" className="container-v section-v">
      <div className="glass rounded-[var(--card-radius)] p-8 text-center md:p-14">
        <h2 id="cta-h" className="text-h2 font-display">Ready to start {course.shortTitle}?</h2>
        <p className="mx-auto mt-3 max-w-xl text-muted-foreground">Send an enquiry and we will help you pick a batch.</p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Magnetic>
            <Button asChild size="lg"><Link href={`/contact?course=${course.accent}#enquire`}><T k="cta.enquire" /></Link></Button>
          </Magnetic>
          <Button asChild size="lg" variant="whatsapp">
            <a href={buildWhatsAppLink(site.whatsapp, { course: course.accent })} target="_blank" rel="noopener noreferrer">
              <WhatsAppIcon /> <T k="cta.whatsapp" />
            </a>
          </Button>
        </div>
      </div>
    </section>
  )
}

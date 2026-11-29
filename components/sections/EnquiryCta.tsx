import Link from 'next/link'
import { Reveal } from '@/components/motion/Reveal'
import { WhatsAppIcon } from '@/components/layout/WhatsAppIcon'
import { Button } from '@/components/ui/button'
import { T } from '@/components/providers/lang'
import { buildWhatsAppLink } from '@/lib/enquiry/whatsapp'
import { site } from '@/content/site'

export function EnquiryCta() {
  return (
    <section aria-labelledby="cta-title" className="container-v section-v">
      <Reveal>
        <div className="glass rounded-[var(--card-radius)] p-8 text-center md:p-16">
          <h2 id="cta-title" className="font-display text-4xl font-semibold md:text-6xl"><T k="enquiry.title" /></h2>
          <p className="mx-auto mt-5 max-w-xl text-lg text-muted-foreground"><T k="enquiry.sub" /></p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Button asChild size="lg"><Link href="/contact#enquire"><T k="cta.enquire" /></Link></Button>
            <Button asChild variant="whatsapp" size="lg">
              <a href={buildWhatsAppLink(site.whatsapp)} target="_blank" rel="noopener noreferrer"><WhatsAppIcon aria-hidden /> <T k="cta.whatsapp" /></a>
            </Button>
          </div>
        </div>
      </Reveal>
    </section>
  )
}

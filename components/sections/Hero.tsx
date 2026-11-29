import Link from 'next/link'
import { Magnetic } from '@/components/motion/Magnetic'
import { WhatsAppIcon } from '@/components/layout/WhatsAppIcon'
import { Button } from '@/components/ui/button'
import { T } from '@/components/providers/lang'
import { buildWhatsAppLink } from '@/lib/enquiry/whatsapp'
import { site } from '@/content/site'
import { SceneTrigger } from './SceneTrigger'

/** Server-rendered hero: the H1 is the LCP, so no JS-gated opacity. The 3D crystal is rendered by the layout. */
export function Hero() {
  return (
    <section aria-labelledby="hero-title" className="container-v relative flex min-h-[100svh] flex-col justify-center pb-16 pt-28 md:pt-36">
      <SceneTrigger scene="vertex" initial />
      <div className="min-w-0 max-w-4xl">
        <p className="eyebrow">Technical Institute of Computer Science · Satara</p>
        <h1 id="hero-title" className="heading-mask mt-5 break-words font-display text-5xl font-semibold leading-[1.02] tracking-tight sm:text-6xl md:text-7xl lg:text-8xl">
          <T k="home.heroTitle" />
        </h1>
        <p className="mt-6 max-w-2xl text-lg text-muted-foreground md:text-xl">
          <T k="home.heroSub" />
        </p>
        <div className="mt-9 flex flex-wrap items-center gap-3">
          <Magnetic>
            <Button asChild size="lg">
              <Link href="/contact#enquire"><T k="cta.enquire" /></Link>
            </Button>
          </Magnetic>
          <Button asChild variant="whatsapp" size="lg">
            <a href={buildWhatsAppLink(site.whatsapp)} target="_blank" rel="noopener noreferrer">
              <WhatsAppIcon aria-hidden /> <T k="cta.whatsapp" />
            </a>
          </Button>
        </div>
        <p className="mt-8 font-mono text-sm text-muted-foreground">Python Full Stack · Java Full Stack</p>
      </div>
    </section>
  )
}

'use client'
import { useSearchParams } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { WhatsAppIcon } from '@/components/layout/WhatsAppIcon'
import { copy } from '@/content/copy'
import { buildWhatsAppLink } from '@/lib/enquiry/whatsapp'
import { site } from '@/content/site'

export function ThankYouContent() {
  const sp = useSearchParams()
  const name = (sp.get('name') ?? '').trim().slice(0, 80)
  const course = sp.get('course')
  return (
    <>
      <h1 className="font-display uppercase text-4xl md:text-5xl">
        {copy['thanks.title']}
      </h1>
      {name && <p className="mt-4 text-lg text-muted-foreground">Thanks, {name}.</p>}
      <h2 className="mt-8 font-display uppercase text-2xl">What happens next</h2>
      <p className="mt-2 text-muted-foreground">
        Our team will call you back during working hours ({site.days}, {site.hours}). Keep your phone nearby.
      </p>
      <Button asChild variant="whatsapp" size="lg" className="mt-8">
        <a href={buildWhatsAppLink(site.whatsapp, { name, course })} target="_blank" rel="noopener noreferrer">
          <WhatsAppIcon />
          Continue on WhatsApp
        </a>
      </Button>
    </>
  )
}

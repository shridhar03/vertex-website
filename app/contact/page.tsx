import type { Metadata } from 'next'
import { Suspense } from 'react'
import { Mail, MapPin, Phone } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { WhatsAppIcon } from '@/components/layout/WhatsAppIcon'
import { ContactEnquiry } from '@/components/forms/ContactEnquiry'
import { UseScene } from '@/components/forms/UseScene'
import { buildWhatsAppLink } from '@/lib/enquiry/whatsapp'
import { site, isPlaceholder } from '@/content/site'

export const metadata: Metadata = {
  title: 'Admissions & Contact | Vertex Technologies',
  description: `Enquire about Python Full Stack and Java Full Stack courses at ${site.name}, ${site.locality}. Call, WhatsApp or send an enquiry.`,
}

const card = 'rounded-[var(--card-radius)] border border-border bg-card p-6 shadow-[var(--shadow-card)]'

export default function ContactPage() {
  const telDigits = site.phone.replace(/[^\d+]/g, '')
  const ph = (v: string) => (isPlaceholder(v) ? 'placeholder-tag' : undefined)
  return (
    <>
      <UseScene scene="calm" />
      <section className="container-v section-v pt-28 md:pt-36">
        <p className="eyebrow">Admissions</p>
        <h1 className="mt-3 font-display uppercase text-4xl md:text-5xl">Admissions &amp; Contact</h1>
        <p className="mt-4 max-w-2xl text-muted-foreground">
          Tell us a little about yourself and our team will call you back. Prefer to talk right now? Call or message us.
        </p>
      </section>

      <section id="enquire" aria-labelledby="enquire-title" className="container-v pb-16 scroll-mt-28">
        <div className={card}>
          <h2 id="enquire-title" className="mb-6 font-display uppercase text-2xl">Start your enquiry</h2>
          <Suspense fallback={<div className="min-h-96" aria-hidden />}>
            <ContactEnquiry />
          </Suspense>
        </div>
      </section>

      <section aria-labelledby="reach-title" className="container-v pb-16">
        <h2 id="reach-title" className="mb-6 font-display uppercase text-2xl">Reach us directly</h2>
        <div className="grid gap-4 md:grid-cols-2">
          <div className={card}>
            <Phone aria-hidden className="mb-3 size-6 text-primary" />
            <h3 className="font-medium">Call</h3>
            <Button asChild variant="ghost" className="mt-3">
              <a href={`tel:${telDigits}`}><span className={ph(site.phone)}>{site.phone}</span></a>
            </Button>
          </div>
          <div className={card}>
            <WhatsAppIcon className="mb-3 size-6 text-wa" />
            <h3 className="font-medium">WhatsApp</h3>
            <Button asChild variant="whatsapp" className="mt-3">
              <a href={buildWhatsAppLink(site.whatsapp)} target="_blank" rel="noopener noreferrer">Chat on WhatsApp</a>
            </Button>
          </div>
          <div className={card}>
            <Mail aria-hidden className="mb-3 size-6 text-primary" />
            <h3 className="font-medium">Email</h3>
            <Button asChild variant="ghost" className="mt-3">
              <a href={`mailto:${site.email}`}><span className={ph(site.email)}>{site.email}</span></a>
            </Button>
          </div>
          <div className={card}>
            <MapPin aria-hidden className="mb-3 size-6 text-primary" />
            <h3 className="font-medium">Visit</h3>
            <p className="mt-3"><span className={ph(site.address)}>{site.address}</span>, {site.locality}, {site.region}</p>
            <p className="mt-2 text-muted-foreground">Open: <span className={ph(site.hours)}>{site.hours}</span></p>
          </div>
        </div>
      </section>

      <section aria-label="Map" className="container-v pb-24">
        <div className="aspect-[16/9] w-full overflow-hidden rounded-[var(--card-radius)] border border-border bg-card">
          {site.mapsEmbedUrl ? (
            <iframe
              src={site.mapsEmbedUrl}
              title={`Map showing ${site.name} in ${site.locality}`}
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              className="size-full border-0"
            />
          ) : (
            <div className="flex size-full flex-col items-center justify-center gap-2 p-6 text-center">
              <span className="placeholder-tag">[ADD GOOGLE MAPS EMBED]</span>
              <span className="text-muted-foreground">{site.address}</span>
            </div>
          )}
        </div>
      </section>
    </>
  )
}

'use client'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { T } from '@/components/providers/lang'
import { WhatsAppIcon } from './WhatsAppIcon'
import { buildWhatsAppLink } from '@/lib/enquiry/whatsapp'
import { site } from '@/content/site'

/** Mobile-only bottom bar with the two success actions. Hidden on the contact and thank-you pages. */
export function StickyEnquireBar() {
  const pathname = usePathname()
  if (pathname === '/contact' || pathname === '/thank-you') return null
  const course = pathname.includes('python') ? 'python' : pathname.includes('java') ? 'java' : null
  return (
    <div
      data-testid="sticky-enquire"
      className="fixed inset-x-0 bottom-0 z-40 flex gap-2 border-t border-border bg-[var(--sticky-bar-bg)] p-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] backdrop-blur-xl md:hidden">
      <Button asChild className="flex-1">
        <Link href={course ? `/contact?course=${course}#enquire` : '/contact#enquire'}><T k="cta.enquire" /></Link>
      </Button>
      <Button asChild variant="whatsapp" className="flex-1">
        <a href={buildWhatsAppLink(site.whatsapp, { course })} target="_blank" rel="noopener noreferrer">
          <WhatsAppIcon /> WhatsApp
        </a>
      </Button>
    </div>
  )
}

import type { Course } from '@/content/courses'
import { site } from '@/content/site'
import { buildWhatsAppLink } from '@/lib/enquiry/whatsapp'
import { Button } from '@/components/ui/button'
import { WhatsAppIcon } from '@/components/layout/WhatsAppIcon'

const inr = (n: number) => `₹${n.toLocaleString('en-IN')}`

export function Fees({ course }: { course: Course }) {
  const { monthly, months, oneTime } = course.pricing
  const monthlyTotal = monthly * months
  const saving = monthlyTotal - oneTime
  const offer = site.launchOffer
  return (
    <section aria-labelledby="fees-h" className="container-v section-v">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <h2 id="fees-h" className="text-h2 font-display uppercase">Fees</h2>
        <p className="rounded-full border border-primary/60 bg-primary/10 px-4 py-2 text-sm font-medium text-foreground">
          Launch offer: <span className="text-primary">{offer.text}</span>
        </p>
      </div>
      <div className="mt-8 grid gap-4 md:grid-cols-2">
        <div className="relative rounded-[var(--card-radius)] border border-primary/70 bg-card p-6 shadow-[var(--shadow-card)] md:p-8">
          <p className="eyebrow">Pay once</p>
          <p className="mt-3 font-display text-5xl uppercase md:text-6xl">{inr(oneTime)}</p>
          <p className="mt-3 text-muted-foreground">Covers the whole {course.duration}. You save {inr(saving)} compared with paying monthly.</p>
          <p className="mt-4 text-sm font-medium text-foreground">First {offer.seats} students pay {inr(oneTime - offer.amount)}</p>
        </div>
        <div className="rounded-[var(--card-radius)] border border-border bg-card p-6 shadow-[var(--shadow-card)] md:p-8">
          <p className="eyebrow">Pay monthly</p>
          <p className="mt-3 font-display text-5xl uppercase md:text-6xl">
            {inr(monthly)}<span className="font-body text-lg normal-case text-muted-foreground"> / month</span>
          </p>
          <p className="mt-3 text-muted-foreground">{months} monthly payments, {inr(monthlyTotal)} in total.</p>
          <p className="mt-4 text-sm font-medium text-foreground">First {offer.seats} students pay {inr(monthlyTotal - offer.amount)} in total</p>
        </div>
      </div>
      <div className="mt-6">
        <Button asChild variant="whatsapp" size="lg">
          <a href={buildWhatsAppLink(site.whatsapp, { course: course.accent })} target="_blank" rel="noopener noreferrer">
            <WhatsAppIcon /> Ask about fees
          </a>
        </Button>
      </div>
    </section>
  )
}

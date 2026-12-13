import type { Metadata } from 'next'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { UseScene } from '@/components/forms/UseScene'
import { BATCH_START, HANDBOOK_FREE } from '@/lib/handbook/access'

export const metadata: Metadata = {
  title: 'Vertex Tech School | Vertex Technologies',
  description: 'Study notes, topic tests, coding practice, key facts and interview questions for 15 Computer Science subjects. One year of access for Vertex students.',
}

const features = [
  ['Study notes', '100 structured topics with code samples, tables and diagrams.'],
  ['Topic tests', '228 MCQs with instant feedback and explanations.'],
  ['Coding practice', '54 problems with reference solutions.'],
  ['Key facts', '216 must-know facts for quick revision.'],
  ['Interview Q&A', '207 questions from beginner to advanced.'],
  ['15 subjects', 'Python, Java, Advanced Java, C++, .NET, HTML5, CSS, JavaScript, SQL, Networks, Architecture, AI, ML, IoT and Cloud.'],
]

const steps = [
  ['Create your account', 'Sign up with your email on this website.'],
  ['Pay and submit the reference', 'Pay at the institute or by UPI, then enter the payment reference in your account.'],
  ['Get one year of access', 'Once we approve your payment, full Vertex Tech School access opens for 365 days from that day.'],
]

export default function HandbookPage() {
  return (
    <>
      <UseScene scene="calm" />
      <section className="container-v section-v pt-28 md:pt-36">
        <p className="eyebrow">Vertex Tech School</p>
        <h1 className="text-display font-display uppercase mt-3 max-w-4xl">Your complete Computer Science study guide</h1>
        <p className="mt-6 max-w-2xl text-lg text-muted-foreground">
          Everything you need for exams, placements and interviews, in one place. {HANDBOOK_FREE ? 'Free for everyone for a limited time.' : 'Included for one year with your Vertex enrolment.'}
          Python and Java batches start on <strong className="text-foreground">{BATCH_START}</strong>.
        </p>
        <div className="mt-8 flex flex-wrap gap-3">
          {HANDBOOK_FREE ? (
            <Button asChild size="lg"><Link href="/handbook/read">Start learning</Link></Button>
          ) : (
            <>
              <Button asChild size="lg"><Link href="/handbook/account">Create account</Link></Button>
              <Button asChild size="lg" variant="ghost"><Link href="/handbook/read">Start learning</Link></Button>
            </>
          )}
        </div>
      </section>
      <section aria-labelledby="hb-feat" className="container-v pb-16">
        <h2 id="hb-feat" className="text-h2 font-display uppercase">What is inside</h2>
        <ul className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {features.map(([t, d]) => (
            <li key={t} className="rounded-[var(--radius-lg)] border border-border bg-card p-6">
              <h3 className="font-heading text-lg">{t}</h3><p className="mt-2 text-muted-foreground">{d}</p>
            </li>
          ))}
        </ul>
      </section>
      {!HANDBOOK_FREE && <section aria-labelledby="hb-how" className="container-v section-v pt-0">
        <h2 id="hb-how" className="text-h2 font-display uppercase">How access works</h2>
        <ol className="mt-8 grid gap-4 md:grid-cols-3">
          {steps.map(([t, d], i) => (
            <li key={t} className="rounded-[var(--radius-lg)] border border-border bg-card p-6">
              <p className="eyebrow">Step {i + 1}</p><h3 className="mt-2 font-heading text-lg">{t}</h3><p className="mt-2 text-muted-foreground">{d}</p>
            </li>
          ))}
        </ol>
      </section>}
    </>
  )
}

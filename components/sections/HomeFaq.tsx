import { Reveal } from '@/components/motion/Reveal'
import { Faq } from '@/components/shared/Faq'
import { T } from '@/components/providers/lang'
import { courseList, type Faq as FaqItem } from '@/content/courses'

function mergedFaq(): FaqItem[] {
  const seen = new Set<string>()
  const out: FaqItem[] = []
  for (const c of courseList) {
    for (const f of c.faq) {
      if (/^why (python|java)\b/i.test(f.q) || seen.has(f.q)) continue
      seen.add(f.q)
      out.push(f)
    }
  }
  return out
}

export function HomeFaq() {
  return (
    <section aria-labelledby="faq-title" className="container-v section-v">
      <Reveal><h2 id="faq-title" className="font-display text-3xl font-semibold md:text-5xl"><T k="home.faqTitle" /></h2></Reveal>
      <div className="mt-10 max-w-3xl"><Faq items={mergedFaq()} idPrefix="home-faq" /></div>
    </section>
  )
}

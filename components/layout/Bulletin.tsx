import Link from 'next/link'
import { site } from '@/content/site'

const items = [
  'Book your slot now',
  'Python & Java Full Stack batches start 20 December 2026',
  `${site.launchOffer.text}`,
  'Learn from a UGC NET Qualified Professor',
  'Course completion certificate included',
]

/** Scrolling announcement bar fixed above the header. Pauses on hover/focus; static under reduced motion. */
export function Bulletin() {
  const row = (dup: boolean) => (
    <ul className={dup ? 'vt-bulletin-dup flex shrink-0' : 'flex shrink-0'} aria-hidden={dup || undefined}>
      {items.map((t) => (
        <li key={t} className="flex items-center gap-6 px-6 whitespace-nowrap">
          <span className={t === items[0] ? 'font-bold uppercase tracking-wider' : ''}>{t}</span>
          <span aria-hidden>★</span>
        </li>
      ))}
    </ul>
  )
  return (
    <Link href="/contact#enquire" aria-label="Book your slot now: enquire about the 20 December batch"
      className="vt-bulletin fixed inset-x-0 top-0 z-[51] flex h-[var(--bulletin-height)] items-center overflow-hidden bg-[var(--button-primary-bg)] text-sm text-[var(--button-primary-fg)]">
      <style>{`
.vt-bulletin-track{display:flex;width:max-content;animation:vt-bulletin 30s linear infinite}
.vt-bulletin:hover .vt-bulletin-track,.vt-bulletin:focus-visible .vt-bulletin-track{animation-play-state:paused}
@keyframes vt-bulletin{to{transform:translateX(-50%)}}
@media (prefers-reduced-motion: reduce){.vt-bulletin-track{animation:none}.vt-bulletin-dup{display:none}}
`}</style>
      <div className="vt-bulletin-track">{row(false)}{row(true)}</div>
    </Link>
  )
}

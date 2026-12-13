'use client'
import Link from 'next/link'
import { useSyncExternalStore } from 'react'
import { Button } from '@/components/ui/button'

/** Consent store in localStorage: { maps: boolean, at: ISO date }. Re-asked after 12 months. */
type Consent = { maps: boolean; at: string }
const KEY = 'vt-consent'
const EVENT = 'vt-consent-change'
const YEAR = 365 * 86_400_000

function parse(raw: string | null): Consent | null {
  try {
    const c = JSON.parse(raw ?? 'null') as Consent | null
    return c && Date.now() - new Date(c.at).getTime() < YEAR ? c : null
  } catch { return null }
}
const snapshot = () => localStorage.getItem(KEY)
const subscribe = (cb: () => void) => { window.addEventListener(EVENT, cb); window.addEventListener('storage', cb); return () => { window.removeEventListener(EVENT, cb); window.removeEventListener('storage', cb) } }

export function setConsent(maps: boolean) {
  localStorage.setItem(KEY, JSON.stringify({ maps, at: new Date().toISOString() }))
  window.dispatchEvent(new Event(EVENT))
}
export function openCookieSettings() { localStorage.removeItem(KEY); window.dispatchEvent(new Event(EVENT)) }

export function useConsent(): Consent | null | undefined {
  const raw = useSyncExternalStore(subscribe, snapshot, () => '__server__')
  return raw === '__server__' ? undefined : parse(raw)
}

/** Bottom banner shown until the visitor chooses. Both choices are equally easy. */
export function CookieConsent() {
  const consent = useConsent()
  if (consent !== null) return null
  return (
    <div role="dialog" aria-live="polite" aria-labelledby="cc-h" className="fixed inset-x-3 bottom-3 z-[60] mx-auto max-w-3xl rounded-[var(--radius-lg)] border border-border bg-card p-5 shadow-[var(--shadow-card)] md:p-6">
      <p id="cc-h" className="font-heading text-lg">Your privacy</p>
      <p className="mt-2 text-sm text-muted-foreground">
        We use only essential browser storage (theme and this choice). With your permission we also load Google Maps on the
        Admissions page, which may set Google cookies. No analytics or ad tracking. Read our{' '}
        <Link href="/cookies" className="text-brand underline">Cookie Policy</Link> and{' '}
        <Link href="/privacy" className="text-brand underline">Privacy Policy</Link>.
      </p>
      <div className="mt-4 flex flex-wrap gap-3">
        <Button size="sm" onClick={() => setConsent(true)}>Accept all</Button>
        <Button size="sm" variant="ghost" onClick={() => setConsent(false)}>Essential only</Button>
      </div>
    </div>
  )
}

export function CookieSettingsButton({ className }: { className?: string }) {
  return <button type="button" onClick={openCookieSettings} className={className ?? 'text-brand underline'}>Cookie settings</button>
}

/** Google Maps iframe that loads only with consent. */
export function ConsentMap({ src, title, fallback }: { src: string; title: string; fallback: string }) {
  const consent = useConsent()
  if (consent?.maps) return <iframe src={src} title={title} loading="lazy" referrerPolicy="no-referrer-when-downgrade" className="size-full border-0" />
  return (
    <div className="flex size-full flex-col items-center justify-center gap-3 p-6 text-center">
      <p className="text-muted-foreground">{fallback}</p>
      <p className="max-w-md text-sm text-muted-foreground">The map is provided by Google and may set cookies.</p>
      <Button size="sm" onClick={() => setConsent(true)}>Load map</Button>
    </div>
  )
}

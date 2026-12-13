import type { Metadata } from 'next'
import { LegalPage, Table } from '@/components/legal/LegalPage'
import { CookieSettingsButton } from '@/components/legal/CookieConsent'

export const metadata: Metadata = {
  title: 'Cookie Policy | Vertex Technologies',
  description: 'The cookies and browser storage the Vertex Technologies website uses, and how to change your choice.',
  alternates: { canonical: '/cookies' },
}

export default function CookiesPage() {
  return (
    <LegalPage title="Cookie Policy" intro={<p>We keep this site light: no analytics, advertising or tracking cookies. Only the items below are used.</p>}>
      <h2>1. Strictly necessary (always on)</h2>
      <p>These are stored in your own browser’s local storage, not sent to us, and are needed for the site to work as you expect.</p>
      <Table head={['Name', 'Purpose', 'Duration']} rows={[
        ['theme', 'Remembers light or dark mode', 'Until you clear browser data'],
        ['vt-consent', 'Remembers your cookie choice', '12 months'],
      ]} />
      <h2>2. Optional third-party content (off until you allow it)</h2>
      <Table head={['Provider', 'Purpose', 'What it may set']} rows={[
        ['Google Maps', 'Shows our location on the Admissions page', 'Google cookies such as NID, under Google’s privacy policy'],
      ]} />
      <p>The map loads only after you choose “Accept all” in the cookie banner or press “Load map”. Until then, no request is made to Google.</p>
      <h2>3. Change your choice</h2>
      <p>You can change or withdraw your choice at any time. It is as easy as giving it.</p>
      <CookieSettingsButton />
    </LegalPage>
  )
}

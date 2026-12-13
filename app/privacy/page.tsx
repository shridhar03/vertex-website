import type { Metadata } from 'next'
import Link from 'next/link'
import { LegalPage, Table } from '@/components/legal/LegalPage'
import { legal } from '@/content/legal'
import { site } from '@/content/site'

export const metadata: Metadata = {
  title: 'Privacy Policy | Vertex Technologies',
  description: 'How Vertex Technologies collects, uses and protects your personal data under the Digital Personal Data Protection Act, 2023.',
  alternates: { canonical: '/privacy' },
}

export default function PrivacyPage() {
  const g = legal.grievance
  return (
    <LegalPage title="Privacy Policy" intro={<p>This notice explains, in plain language, what personal data we collect, why, and the rights you have under India’s Digital Personal Data Protection Act, 2023 (DPDP Act) and the DPDP Rules, 2025.</p>}>
      <h2>1. Who we are</h2>
      <p>The Data Fiduciary responsible for your personal data is <strong>{legal.fiduciary}</strong>. Contact: {site.email}, {site.phone}.</p>

      <h2>2. What personal data we collect and why</h2>
      <p>We collect only what we need for each purpose below. We do not sell your data, and we do not use it for advertising profiles.</p>
      <Table head={['Data', 'Collected from', 'Purpose', 'Basis', 'How long we keep it']} rows={legal.data.map((d) => [d.what, d.where, d.why, d.basis, d.keep])} />
      <p>This website does not use analytics, advertising or tracking cookies. See the <Link href="/cookies">Cookie Policy</Link>.</p>

      <h2>3. Consent</h2>
      <p>When you submit an enquiry you tick a box giving free, specific and informed consent for the purposes above. You can withdraw consent at any time by emailing {site.email} or messaging us on WhatsApp with “Withdraw consent”. Withdrawing is as easy as giving consent. After withdrawal we stop contacting you and erase your enquiry data within 30 days, unless a law requires us to keep it. Withdrawal does not affect anything done before it.</p>

      <h2>4. Children</h2>
      <p>If you are under 18, a parent or lawful guardian must give consent on your behalf before you submit a form or enrol. We may ask the parent or guardian to confirm their identity and consent at the time of admission. We do not track, profile or target advertising at children.</p>

      <h2>5. Who we share data with</h2>
      <p>We share personal data only with service providers (Data Processors) who help us run this website, under contracts that require them to protect it, and with authorities when the law requires.</p>
      <Table head={['Service', 'Why', 'Data involved', 'Where']} rows={legal.thirdParties.map((t) => [t.name, t.purpose, t.data, t.where])} />

      <h2>6. How we protect your data</h2>
      <p>Enquiries are sent over HTTPS and stored in a database that cannot be read from the website (row-level security with no public access). Only authorised staff can view them. We store a one-way hash of your IP address, never the IP itself. We keep access logs for at least one year as required by the DPDP Rules. If a personal data breach happens, we will inform you and the Data Protection Board of India without delay, as the law requires.</p>

      <h2>7. Your rights</h2>
      <ul>
        <li><strong>Access:</strong> ask for a summary of the personal data we hold about you and how we use it.</li>
        <li><strong>Correction and completion:</strong> ask us to correct or update inaccurate or incomplete data.</li>
        <li><strong>Erasure:</strong> ask us to delete your data when it is no longer needed or you withdraw consent.</li>
        <li><strong>Nominate:</strong> name another person to exercise your rights if you die or become unable to.</li>
        <li><strong>Grievance redressal:</strong> complain to our Grievance Officer, and then to the Data Protection Board of India.</li>
      </ul>
      <p>To use any right, email {site.email} with the subject “Data request”. We will reply within 30 days.</p>

      <h2>8. Grievance Officer</h2>
      <p>{g.title}, {site.name}<br />Email: {g.email} · Phone: {g.phone}<br />Hours: {g.hours}<br />Address: {legal.fiduciary}</p>
      <p>If you are not satisfied with our reply, you may complain to the Data Protection Board of India.</p>

      <h2>9. Changes to this policy</h2>
      <p>We will post any changes on this page with a new effective date. For important changes we will ask for your consent again where the law requires.</p>
    </LegalPage>
  )
}

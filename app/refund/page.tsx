import type { Metadata } from 'next'
import { LegalPage } from '@/components/legal/LegalPage'

export const metadata: Metadata = {
  title: 'Refund Policy | Vertex Technologies',
  description: 'Refund policy for Vertex Technologies course fees.',
  alternates: { canonical: '/refund' },
}

export default function RefundPage() {
  return (
    <LegalPage title="Refund Policy" intro={<p>Please read this before paying your course fee.</p>}>
      <h2>Course fees are non-refundable</h2>
      <p>All course fees paid to Vertex Technologies are <strong>non-refundable</strong> once paid.</p>
    </LegalPage>
  )
}

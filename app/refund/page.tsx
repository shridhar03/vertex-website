import type { Metadata } from 'next'
import { LegalPage } from '@/components/legal/LegalPage'
import { site } from '@/content/site'

export const metadata: Metadata = {
  title: 'Refund Policy | Vertex Technologies',
  description: 'When and how Vertex Technologies refunds course fees.',
  alternates: { canonical: '/refund' },
}

export default function RefundPage() {
  return (
    <LegalPage title="Refund Policy" intro={<p>We want you to join with confidence. This policy explains when course fees are refunded.</p>}>
      <h2>1. Before the batch starts</h2>
      <p>If you cancel before your batch’s first class, you get a <strong>full refund</strong> of the fee paid.</p>
      <h2>2. In the first 7 days of the batch</h2>
      <p>If you cancel within 7 days of your batch’s first class, you get a refund of <strong>50%</strong> of the fee paid.</p>
      <h2>3. After 7 days</h2>
      <p>After the first 7 days, fees are not refundable. You may ask to move to a later batch once, subject to seats.</p>
      <h2>4. If we cancel or reschedule</h2>
      <p>If we cancel your batch, or move it by more than 14 days and the new date does not suit you, you get a full refund.</p>
      <h2>5. How to ask for a refund</h2>
      <p>Email {site.email} or message {site.whatsapp} on WhatsApp with your name, course, batch and receipt number. Approved refunds are paid to the original payment method within 7 working days.</p>
      <h2>6. Launch offer</h2>
      <p>For admissions with the launch discount, refunds are calculated on the amount you actually paid.</p>
      <h2>7. Removal for misconduct</h2>
      <p>No refund is due if a student is removed for misconduct under our Terms and Conditions.</p>
    </LegalPage>
  )
}

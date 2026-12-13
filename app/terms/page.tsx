import type { Metadata } from 'next'
import Link from 'next/link'
import { LegalPage } from '@/components/legal/LegalPage'
import { site } from '@/content/site'

export const metadata: Metadata = {
  title: 'Terms and Conditions | Vertex Technologies',
  description: 'Terms for using the Vertex Technologies website, enrolling in courses and using Vertex Tech School.',
  alternates: { canonical: '/terms' },
}

export default function TermsPage() {
  return (
    <LegalPage title="Terms and Conditions" intro={<p>By using this website or enrolling in a course you agree to these terms. Please read them with our <Link href="/privacy">Privacy Policy</Link> and <Link href="/refund">Refund Policy</Link>.</p>}>
      <h2>1. About us</h2>
      <p>This website is run by {site.legalName}, {site.address}, {site.locality} {site.postalCode}, {site.region}, India (“Vertex”, “we”).</p>

      <h2>2. Courses, fees and batches</h2>
      <ul>
        <li>Course details, fees, batch dates and offers shown on this site may change. The fee confirmed on your admission receipt applies to you.</li>
        <li>The launch offer (₹1,000 off) applies to the first 10 confirmed admissions per the order of fee payment, and cannot be exchanged for cash or combined with other offers unless we say so.</li>
        <li>A seat is confirmed only after the fee (or first instalment, if agreed) is paid and a receipt is issued.</li>
        <li>We may reschedule or merge a batch if too few students enrol. If we cancel a batch, you get a full refund or a seat in another batch.</li>
        <li>Placement support, interview preparation and career guidance are part of the program. We do not guarantee a job, salary or placement.</li>
      </ul>

      <h2>3. Certificates</h2>
      <p>A course completion certificate is issued after you complete the course, the required projects and the final assessment, and the fee is fully paid. Certificates are issued by Vertex Technologies and are not a university degree or government qualification.</p>

      <h2>4. Student conduct</h2>
      <p>Be respectful to mentors and classmates, use the lab and equipment with care, and do your own work. We may suspend or remove a student for harassment, cheating, damage or misuse of the lab, without refund for the remaining period.</p>

      <h2>5. Vertex Tech School</h2>
      <p>Vertex Tech School (notes, tests, interview Q&amp;A and coding practice) is offered free for now. We may change, limit or end free access, or make it part of paid courses. Code you run in coding practice runs only in your own browser.</p>

      <h2>6. Copyright and intellectual property</h2>
      <ul>
        <li>The Vertex Technologies name, logo, website design, course syllabus, course materials, recorded sessions, assignments, projects, brochures and posters are © {site.name}. All rights reserved.</li>
        <li>You may use course material for your own learning only. You may not copy, record, resell, publish, share or upload it, or teach from it, without our written permission.</li>
        <li>The study content in Vertex Tech School is adapted from the Computer Science Handbook, released under the MIT License. Its copyright notice and licence are kept with that content.</li>
        <li>Code you write in your own projects belongs to you. We may show your project (with your name, if you agree) in our portfolio and marketing.</li>
        <li>Trademarks of third parties (Python, Java, React and others) belong to their owners and are used only to describe course content.</li>
      </ul>

      <h2>7. Website use</h2>
      <p>Do not misuse the site: no spam, automated scraping, attempts to break security, or false information in forms. We try to keep the site accurate and available but provide it “as is”, and are not liable for indirect losses from using it, to the extent the law allows.</p>

      <h2>8. Governing law</h2>
      <p>These terms are governed by the laws of India. Courts in Satara, Maharashtra have jurisdiction, subject to your rights under the Consumer Protection Act, 2019.</p>

      <h2>9. Contact</h2>
      <p>Questions: {site.email} · {site.phone}.</p>
    </LegalPage>
  )
}

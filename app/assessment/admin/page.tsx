import { Suspense } from 'react'
import type { Metadata } from 'next'
import { AssessmentAdmin } from '@/components/assessment/AssessmentAdmin'

export const metadata: Metadata = { title: 'Assessment admin | Vertex Technologies', robots: { index: false, follow: false } }

export default function Page() {
  return (
    <section className="container-v section-v pt-28 md:pt-36">
      <p className="eyebrow">Staff</p>
      <h1 className="text-h2 font-display uppercase mt-3 mb-8">Assessment admin</h1>
      <Suspense fallback={<div className="min-h-64" aria-busy="true" />}>
        <AssessmentAdmin />
      </Suspense>
    </section>
  )
}

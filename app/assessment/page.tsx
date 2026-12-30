import { Suspense } from 'react'
import type { Metadata } from 'next'
import { StudentPortal } from '@/components/assessment/StudentPortal'

export const metadata: Metadata = {
  title: 'Student online test | Vertex Technologies',
  description: 'Sign in to take your assigned Vertex Technologies aptitude and technical tests.',
  robots: { index: false, follow: false },
}

export default function Page() {
  return (
    <section className="container-v section-v pt-28 md:pt-36">
      <p className="eyebrow">Placement assessment</p>
      <h1 className="text-h2 font-display uppercase mt-3 mb-8">Student online test</h1>
      <Suspense fallback={<div className="min-h-64" aria-busy="true" />}>
        <StudentPortal />
      </Suspense>
    </section>
  )
}

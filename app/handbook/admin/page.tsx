import { Suspense } from 'react'
import type { Metadata } from 'next'
import { HandbookAdmin } from '@/components/handbook/HandbookAdmin'

export const metadata: Metadata = { title: 'Vertex Tech School approvals | Vertex Technologies', robots: { index: false, follow: false } }

export default function Page() {
  return (
    <section className="container-v section-v pt-28 md:pt-36">
      <p className="eyebrow">Staff</p>
      <h1 className="text-h2 font-display uppercase mt-3 mb-8">Vertex Tech School payment approvals</h1>
      <Suspense fallback={<div className="min-h-64" aria-busy="true" />}>
        <HandbookAdmin />
      </Suspense>
    </section>
  )
}

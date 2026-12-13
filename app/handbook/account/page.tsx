import { Suspense } from 'react'
import type { Metadata } from 'next'
import { HandbookAccount } from '@/components/handbook/HandbookAccount'

export const metadata: Metadata = { title: 'My Vertex Tech School account | Vertex Technologies', robots: { index: false, follow: false } }

export default function Page() {
  return (
    <section className="container-v section-v pt-28 md:pt-36">
      <p className="eyebrow">Vertex Tech School</p>
      <h1 className="text-h2 font-display uppercase mt-3 mb-8">My account</h1>
      <Suspense fallback={<div className="min-h-64" aria-busy="true" />}>
        <HandbookAccount />
      </Suspense>
    </section>
  )
}

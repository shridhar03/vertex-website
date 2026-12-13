import { Suspense } from 'react'
import type { Metadata } from 'next'
import { HandbookReader } from '@/components/handbook/HandbookReader'

export const metadata: Metadata = { title: 'Vertex Tech School | Vertex Technologies', robots: { index: false, follow: false } }

export default function Page() {
  return (
    <section className="container-v section-v pt-28 md:pt-36">
      <h1 className="sr-only">Vertex Tech School</h1>
      <Suspense fallback={<div className="min-h-64" aria-busy="true" />}>
        <HandbookReader />
      </Suspense>
    </section>
  )
}

import type { Metadata } from 'next'
import { Suspense } from 'react'
import { ThankYouContent } from '@/components/forms/ThankYouContent'
import { UseScene } from '@/components/forms/UseScene'

export const metadata: Metadata = {
  title: 'Thank you | Vertex Technologies',
  robots: { index: false, follow: false },
}

export default function ThankYouPage() {
  return (
    <section className="container-v section-v pt-28 md:pt-36">
      <UseScene scene="calm" />
      <div className="max-w-2xl">
        <Suspense fallback={<div className="min-h-64" aria-hidden />}>
          <ThankYouContent />
        </Suspense>
      </div>
    </section>
  )
}

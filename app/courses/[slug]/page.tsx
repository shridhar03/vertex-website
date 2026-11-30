import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { courses, courseList, type CourseSlug } from '@/content/courses'
import { CourseHero } from '@/components/course/CourseHero'
import { Audience } from '@/components/course/Audience'
import { Outcomes } from '@/components/course/Outcomes'
import { Syllabus } from '@/components/course/Syllabus'
import { Tools } from '@/components/course/Tools'
import { Projects } from '@/components/course/Projects'
import { Batches } from '@/components/course/Batches'
import { CareerProgram } from '@/components/course/CareerProgram'
import { Fees } from '@/components/course/Fees'
import { CertificatePreview } from '@/components/course/CertificatePreview'
import { ClosingCta } from '@/components/course/ClosingCta'
import { Faq } from '@/components/shared/Faq'
import { Roadmap } from '@/components/shared/Roadmap'
import { JsonLd } from '@/components/shared/JsonLd'
import { breadcrumbJsonLd, courseJsonLd } from '@/lib/seo/jsonld'

// Note: `dynamicParams` is not supported with cacheComponents; unknown slugs 404 via notFound().
export async function generateStaticParams() {
  return courseList.map((c) => ({ slug: c.slug }))
}

function find(slug: string) {
  return Object.hasOwn(courses, slug) ? courses[slug as CourseSlug] : undefined
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const course = find((await params).slug)
  if (!course) return {}
  return {
    title: course.seoTitle,
    description: course.seoDescription,
    alternates: { canonical: `/courses/${course.slug}` },
    openGraph: { title: course.seoTitle, description: course.seoDescription },
  }
}

export default async function CoursePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const course = find(slug)
  if (!course) notFound()
  return (
    <>
      <JsonLd data={courseJsonLd(course)} />
      <JsonLd data={breadcrumbJsonLd([{ name: 'Home', path: '/' }, { name: course.shortTitle, path: `/courses/${course.slug}` }])} />
      <CourseHero course={course} />
      <Audience course={course} />
      <Outcomes course={course} />
      <Syllabus course={course} />
      <Tools course={course} />
      <Projects course={course} />
      <section aria-labelledby="roadmap-h" className="container-v section-v">
        <h2 id="roadmap-h" className="text-h2 font-display uppercase">2 Mini Projects + 1 Major Project + Live Project</h2>
        <div className="mt-10"><Roadmap course={course} /></div>
      </section>
      <CareerProgram course={course} />
      <Batches course={course} />
      <Fees course={course} />
      <CertificatePreview course={course} />
      <section aria-labelledby="faq-h" className="container-v section-v">
        <h2 id="faq-h" className="mb-8 text-h2 font-display uppercase">Frequently asked questions</h2>
        <Faq items={course.faq} idPrefix={slug} />
      </section>
      <ClosingCta course={course} />
    </>
  )
}

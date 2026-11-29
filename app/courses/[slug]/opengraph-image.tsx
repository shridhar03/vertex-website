import { renderOg, ogSize, ogContentType } from '@/lib/seo/og'
import { courseList, getCourse } from '@/content/courses'
export const size = ogSize
export const contentType = ogContentType
export const alt = 'Vertex Technologies full stack course'

export async function generateStaticParams() {
  return courseList.map((c) => ({ slug: c.slug }))
}

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const course = getCourse((await params).slug) ?? courseList[0]
  return renderOg({
    eyebrow: `${course.kicker}`,
    title: `${course.shortTitle} course in Satara`,
    seed: course.accent === 'python' ? 41 : 53,
    accent: course.accent === 'python' ? '#ffd43b' : '#f89820',
  })
}

import { Download } from 'lucide-react'
import type { Course } from '@/content/courses'
import { Button } from '@/components/ui/button'

const base = process.env.NEXT_PUBLIC_BASE_PATH ?? ''

/** Free brochure download. A plain link to the PDF in /public: no form, no sign-in. */
export function BrochureButton({
  course,
  size = 'lg',
  label = 'Download brochure',
  className,
}: {
  course: Course
  size?: 'lg' | 'md'
  label?: string
  className?: string
}) {
  return (
    <Button asChild size={size} variant="ghost" className={className}>
      <a href={`${base}${course.brochure}`} download>
        <Download aria-hidden /> {label}
        <span className="sr-only"> for {course.shortTitle} (free PDF)</span>
      </a>
    </Button>
  )
}

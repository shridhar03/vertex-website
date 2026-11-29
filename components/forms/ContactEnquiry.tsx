'use client'
import { useSearchParams } from 'next/navigation'
import { EnquiryForm } from './EnquiryForm'
import { COURSES, type CourseChoice } from '@/lib/enquiry/schema'

/** Reads ?course= client-side so /contact stays statically renderable. */
export function ContactEnquiry() {
  const c = useSearchParams().get('course')
  const defaultCourse = COURSES.includes(c as CourseChoice) ? (c as CourseChoice) : undefined
  return <EnquiryForm key={defaultCourse ?? 'none'} defaultCourse={defaultCourse} id="contact-enquiry" />
}

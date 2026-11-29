import { COURSE_LABELS, type CourseChoice } from './schema'

export interface WhatsAppContext {
  name?: string | null
  course?: string | null
}

const isCourse = (c: unknown): c is CourseChoice => c === 'python' || c === 'java' || c === 'not-sure'

export function buildWhatsAppText(ctx?: WhatsAppContext): string {
  const name = (ctx?.name ?? '').trim().slice(0, 80)
  const course = isCourse(ctx?.course) ? ctx.course : null
  if (name && course === 'not-sure') return `Hi Vertex, I'm ${name}. I'd like help choosing a course.`
  if (name && course) return `Hi Vertex, I'm ${name}. I just enquired about the ${COURSE_LABELS[course]} course.`
  if (course && course !== 'not-sure') return `Hi Vertex, I'd like to know more about the ${COURSE_LABELS[course]} course.`
  return "Hi Vertex, I'd like to know more about your courses."
}

/** wa.me click-to-chat link. Non-digits in the number are stripped (so a placeholder yields wa.me/ with no number). */
export function buildWhatsAppLink(number: string, ctx?: WhatsAppContext): string {
  const digits = number.replace(/\D/g, '')
  return `https://wa.me/${digits}?text=${encodeURIComponent(buildWhatsAppText(ctx))}`
}

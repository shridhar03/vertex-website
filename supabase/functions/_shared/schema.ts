/**
 * Enquiry validation shared by the browser form and the Supabase Edge Function.
 * Keep this file free of Node/Next imports: it is copied into supabase/functions/_shared by `npm run sync:edge`.
 */
import { z } from 'npm:zod@4.6.7'

export const COURSES = ['python', 'java', 'not-sure'] as const
export const BATCHES = ['morning', 'afternoon', 'evening', 'weekend'] as const
export type CourseChoice = (typeof COURSES)[number]
export type BatchChoice = (typeof BATCHES)[number]

/** Normalise an Indian mobile number to E.164 (+91XXXXXXXXXX), or null if it is not one. */
export function normalisePhone(raw: string): string | null {
  if (!/^[\d\s()+-]*$/.test(raw)) return null
  let digits = raw.replace(/\D/g, '')
  if (digits.length === 12 && digits.startsWith('91')) digits = digits.slice(2)
  else if (digits.length === 11 && digits.startsWith('0')) digits = digits.slice(1)
  if (!/^[6-9]\d{9}$/.test(digits)) return null
  return `+91${digits}`
}

export const PHONE_MESSAGE = 'Enter a valid 10-digit Indian mobile number.'

export const enquirySchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(2, 'Please enter your name.')
      .max(80, 'Name is too long.'),
    phone: z.string().transform((v, ctx) => {
      const n = normalisePhone(v)
      if (!n) {
        ctx.addIssue({ code: 'custom', message: PHONE_MESSAGE })
        return z.NEVER
      }
      return n
    }),
    email: z
      .string()
      .trim()
      .optional()
      .transform((v) => (v ? v : undefined))
      .pipe(z.email('Enter a valid email address.').max(120).optional()),
    course: z.enum(COURSES, 'Choose a course.'),
    preferredBatch: z.enum(BATCHES, 'Choose a preferred batch.'),
    consent: z.literal(true, 'Please allow us to contact you.'),
    source: z
      .string()
      .optional()
      .transform((v) => (v ?? '').slice(0, 300)),
    website: z.string().optional(),
  })
  .superRefine((v, ctx) => {
    if (v.website && v.website.trim() !== '') {
      ctx.addIssue({ code: 'custom', path: ['website'], message: 'honeypot' })
    }
  })

export type EnquiryInput = z.input<typeof enquirySchema>
export type Enquiry = z.output<typeof enquirySchema>

export const COURSE_LABELS: Record<CourseChoice, string> = {
  python: 'Python Full Stack',
  java: 'Java Full Stack',
  'not-sure': 'Not sure yet',
}
export const BATCH_LABELS: Record<BatchChoice, string> = {
  morning: 'Morning',
  afternoon: 'Afternoon',
  evening: 'Evening',
  weekend: 'Weekend',
}

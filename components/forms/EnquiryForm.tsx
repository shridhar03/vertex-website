'use client'

import Link from 'next/link'
import { useRef, useState } from 'react'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Input, NativeSelect } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { WhatsAppIcon } from '@/components/layout/WhatsAppIcon'
import { BATCHES, BATCH_LABELS, COURSES, COURSE_LABELS, enquirySchema, type CourseChoice } from '@/lib/enquiry/schema'
import { submitEnquiry } from '@/lib/enquiry/submit'
import { buildWhatsAppLink } from '@/lib/enquiry/whatsapp'
import { site } from '@/content/site'
import { cn } from '@/lib/utils'

type Field = 'name' | 'phone' | 'email' | 'course' | 'preferredBatch' | 'consent'
const ORDER: Field[] = ['name', 'phone', 'email', 'course', 'preferredBatch', 'consent']

interface Values {
  name: string
  phone: string
  email: string
  course: string
  preferredBatch: string
  consent: boolean
}

export interface EnquiryFormProps {
  defaultCourse?: CourseChoice
  compact?: boolean
  id?: string
}

function initialValues(defaultCourse?: CourseChoice): Values {
  return { name: '', phone: '', email: '', course: defaultCourse ?? '', preferredBatch: '', consent: false }
}

export function EnquiryForm({ defaultCourse, compact = false, id = 'enquiry-form' }: EnquiryFormProps) {
  const router = useRouter()
  const [values, setValues] = useState<Values>(() => initialValues(defaultCourse))
  const [errors, setErrors] = useState<Partial<Record<Field, string>>>({})
  const [pending, setPending] = useState(false)
  const [failed, setFailed] = useState(false)
  const inFlight = useRef(false)
  const refs = useRef<Partial<Record<Field, HTMLElement | null>>>({})
  const [trap, setTrap] = useState('')

  const toInput = (v: Values) => ({
    ...v,
    source: typeof window === 'undefined' ? '' : window.location.pathname + window.location.search,
    // Honeypot is judged only by the server, so a browser that autofills it can never block a real person silently.
    website: '',
  })

  function validate(v: Values) {
    const result = enquirySchema.safeParse(toInput(v))
    const out: Partial<Record<Field, string>> = {}
    if (!result.success) {
      for (const issue of result.error.issues) {
        const key = issue.path[0] as Field
        if (ORDER.includes(key) && !out[key]) out[key] = issue.message
      }
    }
    return { result, errors: out }
  }

  function onBlur(field: Field) {
    const { errors: e } = validate(values)
    setErrors((prev) => ({ ...prev, [field]: e[field] }))
  }

  function set<K extends keyof Values>(k: K, val: Values[K]) {
    setValues((v) => ({ ...v, [k]: val }))
    if (errors[k as Field]) setErrors((prev) => ({ ...prev, [k]: undefined }))
  }

  async function onSubmit(ev: React.FormEvent) {
    ev.preventDefault()
    if (inFlight.current) return
    const { result, errors: e } = validate(values)
    setErrors(e)
    if (!result.success) {
      refs.current[ORDER.find((f) => e[f]) ?? 'name']?.focus()
      return
    }
    inFlight.current = true
    setPending(true)
    setFailed(false)
    const res = await submitEnquiry({ ...result.data, website: trap })
    if (res.ok) {
      const first = result.data.name.split(/\s+/)[0]
      // Clear the form before leaving: with cacheComponents the route stays mounted (hidden) and is restored on Back,
      // so the next visitor on a shared phone must not see these details, and the button must work again.
      setValues(initialValues(defaultCourse))
      inFlight.current = false
      setPending(false)
      router.push(`/thank-you?${new URLSearchParams({ name: first, course: result.data.course })}`)
      return
    }
    inFlight.current = false
    setPending(false)
    setFailed(true)
  }

  const desc = (f: Field) => (errors[f] ? `${id}-${f}-error` : undefined)
  const err = (f: Field) =>
    errors[f] ? (
      <p id={`${id}-${f}-error`} className="mt-1.5 text-sm text-destructive">
        {errors[f]}
      </p>
    ) : null
  const common = (f: Field) => ({
    id: `${id}-${f}`,
    'aria-invalid': errors[f] ? (true as const) : undefined,
    'aria-describedby': desc(f),
    onBlur: () => onBlur(f),
  })
  const row = cn('flex flex-col', compact ? 'gap-1' : 'gap-1.5')

  return (
    <form onSubmit={onSubmit} noValidate className={cn('grid gap-5', !compact && 'md:grid-cols-2')} aria-busy={pending}>
      <div className={row}>
        <Label htmlFor={`${id}-name`}>Name</Label>
        <Input {...common('name')} ref={(el) => { refs.current.name = el }} name="name" autoComplete="name" value={values.name} onChange={(e) => set('name', e.target.value)} />
        {err('name')}
      </div>
      <div className={row}>
        <Label htmlFor={`${id}-phone`}>Phone number</Label>
        <Input {...common('phone')} ref={(el) => { refs.current.phone = el }} name="phone" type="tel" inputMode="tel" autoComplete="tel" placeholder="98765 43210" value={values.phone} onChange={(e) => set('phone', e.target.value)} />
        {err('phone')}
      </div>
      <div className={cn(row, !compact && 'md:col-span-2')}>
        <Label htmlFor={`${id}-email`}>Email (optional)</Label>
        <Input {...common('email')} ref={(el) => { refs.current.email = el }} name="email" type="email" autoComplete="email" value={values.email} onChange={(e) => set('email', e.target.value)} />
        {err('email')}
      </div>
      <div className={row}>
        <Label htmlFor={`${id}-course`}>Course</Label>
        <NativeSelect {...common('course')} ref={(el) => { refs.current.course = el }} name="course" value={values.course} onChange={(e) => set('course', e.target.value)}>
          <option value="">Select a course</option>
          {COURSES.map((c) => (
            <option key={c} value={c}>{COURSE_LABELS[c]}</option>
          ))}
        </NativeSelect>
        {err('course')}
      </div>
      <div className={row}>
        <Label htmlFor={`${id}-preferredBatch`}>Preferred batch</Label>
        <NativeSelect {...common('preferredBatch')} ref={(el) => { refs.current.preferredBatch = el }} name="preferredBatch" value={values.preferredBatch} onChange={(e) => set('preferredBatch', e.target.value)}>
          <option value="">Select a batch</option>
          {BATCHES.map((b) => (
            <option key={b} value={b}>{BATCH_LABELS[b]}</option>
          ))}
        </NativeSelect>
        {err('preferredBatch')}
      </div>

      <div className={cn(!compact && 'md:col-span-2')}>
        <div className="flex items-start gap-3">
          <input
            {...common('consent')}
            ref={(el) => { refs.current.consent = el }}
            type="checkbox"
            name="consent"
            checked={values.consent}
            onChange={(e) => set('consent', e.target.checked)}
            className="mt-0.5 size-6 shrink-0 cursor-pointer accent-[var(--color-signal-text)]"
          />
          <Label htmlFor={`${id}-consent`} className="min-h-6 cursor-pointer font-normal leading-6">
            I agree that Vertex Technologies may use my name, phone, email and course choice to contact me by phone, WhatsApp or email about admissions, as explained in the{' '}
            <Link href="/privacy" className="underline underline-offset-2 hover:text-brand">Privacy Policy</Link>. I can withdraw consent anytime. If I am under 18, my parent or guardian agrees.
          </Label>
        </div>
        {err('consent')}
      </div>

      {/* Honeypot: real users never see or reach this. */}
      <div aria-hidden="true" className="absolute -left-[9999px] size-px overflow-hidden">
        <input type="text" name="vt_hp_field" tabIndex={-1} autoComplete="off" value={trap} onChange={(e) => setTrap(e.target.value)} />
      </div>

      <div className={cn('flex flex-col gap-3', !compact && 'md:col-span-2')}>
        <Button type="submit" size="lg" disabled={pending} className="w-full sm:w-auto sm:self-start">
          {pending ? 'Sending…' : 'Send enquiry'}
        </Button>
        {failed && (
          <div role="alert" className="rounded-[var(--card-radius)] border border-destructive p-4 text-sm">
            <p className="mb-3">Something went wrong and we could not send your enquiry. Your details are still here.</p>
            <Button asChild variant="whatsapp" size="sm">
              <a href={buildWhatsAppLink(site.whatsapp, { name: values.name, course: values.course })} target="_blank" rel="noopener noreferrer">
                <WhatsAppIcon />
                Send on WhatsApp instead
              </a>
            </Button>
          </div>
        )}
      </div>
    </form>
  )
}

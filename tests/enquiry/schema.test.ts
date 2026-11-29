import { describe, expect, it } from 'vitest'
import { enquirySchema, normalisePhone } from '@/lib/enquiry/schema'

const valid = {
  name: 'Asha Patil',
  phone: '9876543210',
  email: '',
  course: 'python',
  preferredBatch: 'evening',
  consent: true,
  source: '/courses/python-full-stack',
  website: '',
}

describe('normalisePhone', () => {
  it.each([
    ['9876543210', '+919876543210'],
    ['+91 98765 43210', '+919876543210'],
    ['098765-43210', '+919876543210'],
    ['91 9876543210', '+919876543210'],
    ['(+91) 98765-43210', '+919876543210'],
  ])('%s → %s', (raw, out) => expect(normalisePhone(raw)).toBe(out))
  it.each(['987654321', '98765432101', '5876543210', '98765abc10', '', '+1 415 555 0100'])('rejects %s', (raw) => {
    expect(normalisePhone(raw)).toBeNull()
  })
})

describe('enquirySchema', () => {
  it('accepts a valid enquiry and normalises the phone', () => {
    const r = enquirySchema.safeParse({ ...valid, phone: '+91 98765 43210' })
    expect(r.success).toBe(true)
    if (r.success) {
      expect(r.data.phone).toBe('+919876543210')
      expect(r.data.email).toBeUndefined()
    }
  })
  it('accepts a Devanagari name as typed', () => {
    const r = enquirySchema.safeParse({ ...valid, name: 'श्रीधर' })
    expect(r.success && r.data.name).toBe('श्रीधर')
  })
  it('trims the name and rejects too short names', () => {
    expect(enquirySchema.safeParse({ ...valid, name: '  A ' }).success).toBe(false)
  })
  it('rejects names over 80 chars', () => {
    expect(enquirySchema.safeParse({ ...valid, name: 'a'.repeat(81) }).success).toBe(false)
  })
  it('rejects a bad phone with a helpful message', () => {
    const r = enquirySchema.safeParse({ ...valid, phone: '12345' })
    expect(r.success).toBe(false)
    if (!r.success) expect(r.error.issues[0].message).toMatch(/10-digit/)
  })
  it('validates email only when present', () => {
    expect(enquirySchema.safeParse({ ...valid, email: 'asha@example.com' }).success).toBe(true)
    expect(enquirySchema.safeParse({ ...valid, email: 'not-an-email' }).success).toBe(false)
  })
  it('requires consent', () => {
    expect(enquirySchema.safeParse({ ...valid, consent: false }).success).toBe(false)
  })
  it('rejects unknown course and batch', () => {
    expect(enquirySchema.safeParse({ ...valid, course: 'php' }).success).toBe(false)
    expect(enquirySchema.safeParse({ ...valid, preferredBatch: 'midnight' }).success).toBe(false)
  })
  it('flags a filled honeypot with code honeypot', () => {
    const r = enquirySchema.safeParse({ ...valid, website: 'http://spam' })
    expect(r.success).toBe(false)
    if (!r.success) expect(r.error.issues.some((i) => i.message === 'honeypot')).toBe(true)
  })
  it('caps source length', () => {
    const r = enquirySchema.safeParse({ ...valid, source: 'x'.repeat(600) })
    expect(r.success && r.data.source.length).toBe(300)
  })
})

import { describe, expect, it } from 'vitest'
import { buildWhatsAppLink } from '@/lib/enquiry/whatsapp'

const decode = (url: string) => decodeURIComponent(new URL(url).searchParams.get('text') ?? '')

describe('buildWhatsAppLink', () => {
  it('uses digits only from the number', () => {
    expect(buildWhatsAppLink('+91 98765-43210').startsWith('https://wa.me/919876543210?text=')).toBe(true)
  })
  it('handles a placeholder number without crashing', () => {
    expect(buildWhatsAppLink('[WHATSAPP NUMBER]').startsWith('https://wa.me/?text=')).toBe(true)
  })
  it('personalises with name and course', () => {
    expect(decode(buildWhatsAppLink('9876543210', { name: 'Asha', course: 'python' }))).toBe(
      "Hi Vertex, I'm Asha. I just enquired about the Python Full Stack course.",
    )
    expect(decode(buildWhatsAppLink('9876543210', { name: 'Asha', course: 'java' }))).toBe(
      "Hi Vertex, I'm Asha. I just enquired about the Java Full Stack course.",
    )
  })
  it('falls back to generic text without context', () => {
    for (const ctx of [undefined, {}, { name: null, course: null }, { name: '', course: 'nope' }]) {
      const text = decode(buildWhatsAppLink('9876543210', ctx))
      expect(text).toBe("Hi Vertex, I'd like to know more about your courses.")
    }
  })
  it('name only, or not-sure course', () => {
    expect(decode(buildWhatsAppLink('9876543210', { name: 'Asha', course: 'not-sure' }))).toBe(
      "Hi Vertex, I'm Asha. I'd like help choosing a course.",
    )
  })
  it('never contains undefined or null', () => {
    const text = decode(buildWhatsAppLink('9876543210', { name: undefined, course: 'python' }))
    expect(text).not.toMatch(/undefined|null/)
    expect(text).toBe("Hi Vertex, I'd like to know more about the Python Full Stack course.")
  })
  it('trims and limits a long name', () => {
    const text = decode(buildWhatsAppLink('9876543210', { name: '  ' + 'A'.repeat(200), course: 'python' }))
    expect(text).toContain("I'm " + 'A'.repeat(80) + '.')
  })
})

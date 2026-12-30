import { readdirSync, readFileSync } from 'node:fs'
import path from 'node:path'
import { describe, expect, it } from 'vitest'
import { courses, courseList } from '@/content/courses'
import { site } from '@/content/site'
import { copy } from '@/content/copy'
import { buildWhatsAppLink } from '@/lib/enquiry/whatsapp'

describe('courses', () => {
  it('has both slugs', () => {
    expect(courseList.map((c) => c.slug)).toEqual(['python-full-stack', 'java-full-stack'])
  })
  it.each(courseList)('$slug has mini, mini, major, live projects in order', (c) => {
    expect(c.projects.map((p) => p.kind)).toEqual(['mini', 'mini', 'major', 'live'])
  })
  it('python modules follow the brief', () => {
    const m = courses['python-full-stack'].modules
    expect(m).toHaveLength(9)
    expect(m[0].title).toBe('Python core & OOP')
    expect(m[8].title).toBe('Deployment')
  })
  it('java modules follow the brief', () => {
    const m = courses['java-full-stack'].modules
    expect(m).toHaveLength(11)
    expect(m[0].title).toBe('Core Java & OOP')
    expect(m[10].title).toBe('Deployment')
  })
  it.each(courseList)('$slug keeps placeholders for unknown facts', (c) => {
    expect(c.batches).toBe('New batch starts 20 December 2026')
  })
  it('uses the real fees from the institute', () => {
    expect(courses['python-full-stack'].pricing).toEqual({ price: 9999 })
    expect(courses['java-full-stack'].pricing).toEqual({ price: 9499 })
    for (const c of courseList) {
      expect(c.duration).toBe('3 months')
    }
    expect(site.launchOffer).toMatchObject({ amount: 1000, seats: 10 })
  })
  it.each(courseList)('$slug links to a free brochure PDF that exists', (c) => {
    expect(c.brochure).toMatch(/^\/brochures\/.+\.pdf$/)
    const pdf = readFileSync(path.join(process.cwd(), 'public', c.brochure))
    expect(pdf.subarray(0, 5).toString()).toBe('%PDF-')
  })
  it.each(courseList)('$slug has SEO title for Satara', (c) => {
    expect(c.seoTitle).toMatch(/Full Stack Course in Satara \| Vertex Technologies$/)
  })
})

describe('site', () => {
  it('keeps placeholders for details not yet provided', () => {
    expect(site.address).toBe('Hall No. 206, Fortune Plaza, Kamathipura')
  })
  it('uses the real phone and WhatsApp number with the India country code', () => {
    expect(site.phone).toBe('+91 70572 62648')
    expect(site.whatsapp).toBe('+91 70572 62648')
    expect(site.email).toBe('vertextechnologie@gmail.com')
    expect(buildWhatsAppLink(site.whatsapp).startsWith('https://wa.me/917057262648?text=')).toBe(true)
  })
})

describe('no invented statistics in content', () => {
  const dir = path.resolve(__dirname, '../content')
  const files = readdirSync(dir).filter((f) => f.endsWith('.ts'))
  it.each(files)('%s has no stat-like claims', (f) => {
    // "first 10 students" is the institute's own launch offer (supplied by the owner), not a claim.
    const src = readFileSync(path.join(dir, f), 'utf8').replace(/first 10 students/gi, '')
    expect(src).not.toMatch(/\d+\s*%|\d+\+?\s*(students|placements|placed|LPA|alumni|companies|reviews)/i)
  })
})

describe('copy', () => {
  it('every label is non-empty English text', () => {
    for (const v of Object.values(copy)) {
      expect(v.length).toBeGreaterThan(0)
      expect(v).not.toMatch(/[\u0900-\u097F]/)
    }
  })
})

describe('contact placeholders only in site.ts (review I-5)', () => {
  const dir = path.resolve(__dirname, '../content')
  const files = readdirSync(dir).filter((f) => f.endsWith('.ts') && f !== 'site.ts')
  it.each(files)('%s has no hard-coded contact placeholders', (f) => {
    expect(readFileSync(path.join(dir, f), 'utf8')).not.toMatch(/\[(ADDRESS|PHONE|EMAIL|WHATSAPP NUMBER)\]/)
  })
})

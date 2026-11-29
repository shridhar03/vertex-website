import { readdirSync, readFileSync } from 'node:fs'
import path from 'node:path'
import { describe, expect, it } from 'vitest'
import { courses, courseList } from '@/content/courses'
import { site } from '@/content/site'
import { dict, t, type I18nKey } from '@/content/i18n'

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
    expect(c.duration).toBe('[COURSE DURATION]')
    expect(c.fees).toBe('[FEES]')
    expect(c.batches).toBe('[BATCH TIMINGS]')
  })
  it.each(courseList)('$slug has SEO title for Satara', (c) => {
    expect(c.seoTitle).toMatch(/Full Stack Course in Satara \| Vertex Technologies$/)
  })
})

describe('site', () => {
  it('keeps contact placeholders', () => {
    expect(site.address).toBe('[ADDRESS]')
    expect(site.phone).toBe('[PHONE]')
    expect(site.whatsapp).toBe('[WHATSAPP NUMBER]')
    expect(site.email).toBe('[EMAIL]')
  })
})

describe('no invented statistics in content', () => {
  const dir = path.resolve(__dirname, '../content')
  const files = readdirSync(dir).filter((f) => f.endsWith('.ts'))
  it.each(files)('%s has no stat-like claims', (f) => {
    const src = readFileSync(path.join(dir, f), 'utf8')
    expect(src).not.toMatch(/\d+\s*%|\d+\+?\s*(students|placements|placed|LPA|alumni|companies|reviews)/i)
  })
})

describe('i18n', () => {
  it('every key has en and mr', () => {
    for (const k of Object.keys(dict) as I18nKey[]) {
      expect(dict[k].en.length).toBeGreaterThan(0)
      expect(dict[k].mr.length).toBeGreaterThan(0)
    }
  })
  it('t returns language string', () => {
    expect(t('cta.enquire', 'en')).toBe('Enquire Now')
    expect(t('cta.enquire', 'mr')).not.toBe('Enquire Now')
  })
})

describe('contact placeholders only in site.ts (review I-5)', () => {
  const dir = path.resolve(__dirname, '../content')
  const files = readdirSync(dir).filter((f) => f.endsWith('.ts') && f !== 'site.ts')
  it.each(files)('%s has no hard-coded contact placeholders', (f) => {
    expect(readFileSync(path.join(dir, f), 'utf8')).not.toMatch(/\[(ADDRESS|PHONE|EMAIL|WHATSAPP NUMBER)\]/)
  })
})

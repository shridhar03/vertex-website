import { describe, expect, it } from 'vitest'
import { courseJsonLd, orgJsonLd, breadcrumbJsonLd } from '@/lib/seo/jsonld'
import { courses } from '@/content/courses'
import sitemap from '@/app/sitemap'
import robots from '@/app/robots'

describe('orgJsonLd', () => {
  const o = orgJsonLd()
  it('is an EducationalOrganization + LocalBusiness in Satara', () => {
    expect(o['@context']).toBe('https://schema.org')
    expect(o['@type']).toEqual(['EducationalOrganization', 'LocalBusiness'])
    expect(o.name).toBe('Vertex Technologies')
    expect(o.address.addressLocality).toBe('Satara')
    expect(o.address.addressRegion).toBe('Maharashtra')
    expect(o.address.addressCountry).toBe('IN')
  })
  it('omits placeholder contact values instead of publishing them', () => {
    const json = JSON.stringify(o)
    expect(json).not.toContain('[PHONE]')
    expect(json).not.toContain('[EMAIL]')
    expect(json).not.toContain('[ADDRESS]')
  })
})

describe('courseJsonLd', () => {
  it.each(Object.values(courses))('$slug is a Course provided by Vertex', (c) => {
    const j = courseJsonLd(c)
    expect(j['@type']).toBe('Course')
    expect(j.name).toBe(c.title)
    expect(j.provider.name).toBe('Vertex Technologies')
    expect(j.url).toMatch(new RegExp(`/courses/${c.slug}$`))
    expect(j.syllabusSections).toHaveLength(c.modules.length)
    expect(JSON.stringify(j)).not.toContain('[FEES]')
  })
})

describe('breadcrumbJsonLd', () => {
  it('lists items in order', () => {
    const b = breadcrumbJsonLd([{ name: 'Home', path: '/' }, { name: 'Python', path: '/courses/python-full-stack' }])
    expect(b.itemListElement.map((i: { position: number }) => i.position)).toEqual([1, 2])
  })
})

describe('sitemap + robots', () => {
  it('lists the 6 indexable routes, not thank-you', () => {
    const urls = sitemap().map((e) => new URL(e.url).pathname)
    expect(urls.sort()).toEqual(['/', '/about', '/contact', '/cookies', '/courses/java-full-stack', '/courses/python-full-stack', '/handbook', '/privacy', '/refund', '/terms'])
  })
  it('robots points to the sitemap and disallows thank-you', () => {
    const r = robots()
    expect(String(r.sitemap)).toMatch(/\/sitemap\.xml$/)
    expect(JSON.stringify(r.rules)).toContain('/thank-you')
  })
})

describe('course SEO titles', () => {
  it('match the brief', () => {
    expect(courses['python-full-stack'].seoTitle).toBe('Python Full Stack Course in Satara | Vertex Technologies')
    expect(courses['java-full-stack'].seoTitle).toBe('Java Full Stack Course in Satara | Vertex Technologies')
  })
})

import { render } from '@testing-library/react'
import { beforeAll, describe, expect, it } from 'vitest'
import Home from '@/app/page'

beforeAll(() => {
  window.matchMedia = ((q: string) => ({
    matches: q.includes('reduce'), media: q, onchange: null,
    addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {}, dispatchEvent: () => false,
  })) as unknown as typeof window.matchMedia
  globalThis.IntersectionObserver = class { observe() {} unobserve() {} disconnect() {} takeRecords() { return [] } root = null; rootMargin = ''; thresholds = [] } as unknown as typeof IntersectionObserver
})

describe('Home page', () => {
  it('renders the expected structure', () => {
    const { container } = render(<Home />)
    expect(container.querySelectorAll('h1')).toHaveLength(1)
    const hrefs = Array.from(container.querySelectorAll('a')).map((a) => a.getAttribute('href') ?? '')
    expect(hrefs).toContain('/courses/python-full-stack')
    expect(hrefs).toContain('/courses/java-full-stack')
    expect(hrefs).toContain('/contact#enquire')
    expect(hrefs.some((h) => h.includes('wa.me'))).toBe(true)
    const clone = container.cloneNode(true) as HTMLElement
    clone.querySelectorAll('style').forEach((n) => n.remove()) // CSS is not visible copy
    const m = (clone.textContent ?? '').match(/.{0,20}(\d+\s*%|\d+\+\s*students).{0,20}/i); expect(m?.[0]).toBeUndefined()
  })
})

import { describe, it, expect, vi, beforeAll, afterEach } from 'vitest'
import { render, screen, cleanup } from '@testing-library/react'

vi.mock('next/navigation', () => ({
  notFound: () => {
    throw new Error('NEXT_NOT_FOUND')
  },
  useRouter: () => ({ push: vi.fn() }),
  usePathname: () => '/',
}))

afterEach(cleanup)
beforeAll(() => {
  window.matchMedia = ((q: string) => ({ matches: false, media: q, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {}, onchange: null, dispatchEvent: () => false })) as unknown as typeof window.matchMedia
  class IO { observe() {} unobserve() {} disconnect() {} takeRecords() { return [] } }
  ;(globalThis as unknown as { IntersectionObserver: unknown }).IntersectionObserver = IO
})

async function renderCourse(slug: string) {
  const { default: Page } = await import('@/app/courses/[slug]/page')
  const ui = await Page({ params: Promise.resolve({ slug }) })
  return render(ui)
}

describe('course page', () => {
  it('generateStaticParams returns both slugs', async () => {
    const { generateStaticParams } = await import('@/app/courses/[slug]/page')
    expect(await generateStaticParams()).toEqual([{ slug: 'python-full-stack' }, { slug: 'java-full-stack' }])
  })

  it('unknown slug calls notFound', async () => {
    await expect(renderCourse('nope')).rejects.toThrow('NEXT_NOT_FOUND')
  })

  it('python renders 9 module triggers with aria-expanded', async () => {
    await renderCourse('python-full-stack')
    const triggers = screen.getAllByRole('button', { name: /^Module \d\d/ })
    expect(triggers).toHaveLength(9)
    triggers.forEach((b) => expect(b).toHaveAttribute('aria-expanded'))
  })

  it('java renders 11 module triggers', async () => {
    await renderCourse('java-full-stack')
    expect(screen.getAllByRole('button', { name: /^Module \d\d/ })).toHaveLength(11)
  })

  it('shows certificate SAMPLE and exactly one h1', async () => {
    await renderCourse('python-full-stack')
    expect(screen.getByRole('img', { name: 'Sample certificate design' })).toHaveTextContent('SAMPLE')
    expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1)
  })
})

describe('career accelerator program', () => {
  it.each([
    ['python-full-stack', 'Python Full Stack + Career Accelerator Program', '₹10,000', 'Django and databases'],
    ['java-full-stack', 'Java Full Stack + Career Accelerator Program', '₹10,000', 'JDBC, Spring Boot and MySQL'],
  ])('%s shows its program, price, pillars and journey', async (slug, name, total, month2) => {
    await renderCourse(slug)
    expect(screen.getByRole('heading', { level: 2, name })).toBeTruthy()
    expect(screen.getAllByText(total, { exact: false }).length).toBeGreaterThan(0)
    for (const w of ['Code', 'Career', 'Compete', 'Innovate', 'Connect']) expect(screen.getByText(w)).toBeTruthy()
    expect(screen.getByText(/Pillar 6/)).toBeTruthy()
    expect(screen.getByText(month2)).toBeTruthy()
    expect(screen.getByRole('table', { name: /included in the course fee/i })).toBeTruthy()
  })
})

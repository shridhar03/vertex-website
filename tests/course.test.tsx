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

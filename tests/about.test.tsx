import { describe, it, expect, vi, beforeAll, afterEach } from 'vitest'
import { render, screen, cleanup } from '@testing-library/react'

vi.mock('next/navigation', () => ({ useRouter: () => ({ push: vi.fn() }), usePathname: () => '/' }))

afterEach(cleanup)
beforeAll(() => {
  window.matchMedia = ((q: string) => ({ matches: false, media: q, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {}, onchange: null, dispatchEvent: () => false })) as unknown as typeof window.matchMedia
  class IO { observe() {} unobserve() {} disconnect() {} takeRecords() { return [] } }
  ;(globalThis as unknown as { IntersectionObserver: unknown }).IntersectionObserver = IO
})

describe('about page', () => {
  it('has one h1 and placeholders', async () => {
    const { default: About } = await import('@/app/about/page')
    render(<About />)
    expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1)
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('About Vertex Technologies')
    expect(screen.getAllByText('[ADD CAMPUS PHOTO]').length).toBe(2)
    expect(screen.getByText('[NUMBER OF SYSTEMS]')).toBeInTheDocument()
    expect(screen.getByText('[ADD FOUNDING YEAR AND STORY]')).toBeInTheDocument()
  })
})

describe('educator profile', () => {
  it('shows Prof. Shridhar Chavan with portfolio, resume and LinkedIn links', async () => {
    const { default: About } = await import('@/app/about/page')
    render(<About />)
    expect(screen.getByRole('heading', { level: 2, name: 'Prof. Shridhar Chavan' })).toBeInTheDocument()
    expect(screen.getByRole('img', { name: /Portrait of Prof\. Shridhar Chavan/ })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: /View portfolio/ })).toHaveAttribute('href', 'https://shridhar03.github.io/portfolio/')
    expect(screen.getByRole('link', { name: /Resume \(PDF\)/ })).toHaveAttribute('href', 'https://shridhar03.github.io/portfolio/Shridhar_Chavan_Resume.pdf')
    expect(screen.getByRole('link', { name: /LinkedIn/ })).toHaveAttribute('href', 'https://www.linkedin.com/in/shridhar-chavan/')
    expect(screen.getByText('Qualified, January 2025')).toBeInTheDocument()
  })
})

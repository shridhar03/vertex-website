import { describe, it, expect, vi, afterEach } from 'vitest'

import { render, screen, cleanup } from '@testing-library/react'

const q = vi.hoisted(() => ({ value: 'course=java' }))
vi.mock('next/navigation', () => ({
  useRouter: () => ({ push: vi.fn() }),
  usePathname: () => '/contact',
  useSearchParams: () => new URLSearchParams(q.value),
}))
vi.mock('@/lib/three/scene-store', () => ({ useScene: vi.fn() }))

import ContactPage, { metadata } from '@/app/contact/page'
import ThankYouPage, { metadata as tyMeta } from '@/app/thank-you/page'
import { site } from '@/content/site'

afterEach(() => cleanup())

describe('/contact', () => {
  it('renders heading, form section, tel and WhatsApp links, maps placeholder', () => {
    const { container } = render(<ContactPage />)
    expect(metadata.title).toBe('Admissions & Contact | Vertex Technologies')
    expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1)
    expect(container.querySelector('section#enquire')).not.toBeNull()
    const tel = container.querySelector('a[href^="tel:"]')
    expect(tel).not.toBeNull()
    expect(container.querySelector('a[href^="https://wa.me/"]')).not.toBeNull()
    expect(site.mapsEmbedUrl).toContain('Fortune+Plaza')
    expect(container.querySelector('iframe')).toBeNull() // map waits for cookie consent
    expect(screen.getByRole('button', { name: 'Load map' })).toBeInTheDocument()
    expect(screen.getByLabelText(/^course/i)).toHaveValue('java')
  })
})

describe('/thank-you', () => {
  it('is noindex and never prints undefined/null', () => {
    q.value = ''
    expect(tyMeta.robots).toMatchObject({ index: false })
    const { container } = render(<ThankYouPage />)
    expect(container.textContent).not.toMatch(/undefined|null/)
    const wa = screen.getByRole('link', { name: /continue on whatsapp/i })
    expect(wa.getAttribute('href')).toContain(encodeURIComponent("Hi Vertex, I'd like to know more about your courses."))
  })
})

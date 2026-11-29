import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { render, screen, waitFor, cleanup, fireEvent } from "@testing-library/react"
import userEvent from '@testing-library/user-event'

const push = vi.fn()
vi.mock('next/navigation', () => ({ useRouter: () => ({ push }), usePathname: () => '/contact' }))
vi.mock('@/lib/enquiry/submit', () => ({ submitEnquiry: vi.fn() }))

import { EnquiryForm } from '@/components/forms/EnquiryForm'
import { submitEnquiry } from '@/lib/enquiry/submit'
import { buildWhatsAppLink } from '@/lib/enquiry/whatsapp'
import { site } from '@/content/site'

const submit = vi.mocked(submitEnquiry)

async function fillValid(user: ReturnType<typeof userEvent.setup>) {
  await user.type(screen.getByLabelText(/^name/i), 'Sridhar Patil')
  await user.type(screen.getByLabelText(/^phone/i), '098765-43210')
  await user.selectOptions(screen.getByLabelText(/^course/i), 'java')
  await user.selectOptions(screen.getByLabelText(/batch/i), 'evening')
  await user.click(screen.getByRole('checkbox'))
}

beforeEach(() => {
  window.history.replaceState({}, '', '/contact?utm_source=x')
  push.mockReset()
  submit.mockReset()
})
afterEach(() => cleanup())

describe('EnquiryForm', () => {
  it('shows inline errors wired with aria-describedby and focuses the first invalid field', async () => {
    const user = userEvent.setup()
    render(<EnquiryForm />)
    await user.click(screen.getByRole('button', { name: /send enquiry/i }))
    const name = screen.getByLabelText(/^name/i)
    expect(name).toHaveAttribute('aria-invalid', 'true')
    const errId = name.getAttribute('aria-describedby')!
    expect(errId).toBeTruthy()
    expect(document.getElementById(errId)).toHaveTextContent(/enter your name/i)
    expect(name).toHaveFocus()
    expect(submit).not.toHaveBeenCalled()
  })

  it('validates a field on blur', async () => {
    const user = userEvent.setup()
    render(<EnquiryForm />)
    await user.type(screen.getByLabelText(/^phone/i), '12345')
    await user.tab()
    expect(screen.getByLabelText(/^phone/i)).toHaveAttribute('aria-invalid', 'true')
    expect(screen.getByText(/valid 10-digit/i)).toBeInTheDocument()
  })

  it('has a hidden honeypot that is not reachable by keyboard or assistive tech', () => {
    render(<EnquiryForm />)
    const hp = document.querySelector('input[name="vt_hp_field"]') as HTMLInputElement
    expect(hp).toHaveAttribute('tabindex', '-1')
    expect(hp).toHaveAttribute('autocomplete', 'off')
    expect(hp.closest('[aria-hidden="true"]')).not.toBeNull()
  })

  it('applies defaultCourse', () => {
    render(<EnquiryForm defaultCourse="python" />)
    expect(screen.getByLabelText(/^course/i)).toHaveValue('python')
  })

  it('disables the button while pending so a double tap sends once, then redirects', async () => {
    const user = userEvent.setup()
    let resolve!: (v: { ok: true }) => void
    submit.mockReturnValue(new Promise((r) => (resolve = r)))
    render(<EnquiryForm />)
    await fillValid(user)
    const btn = screen.getByRole('button', { name: /send enquiry/i })
    await user.dblClick(btn)
    expect(submit).toHaveBeenCalledTimes(1)
    expect(screen.getByRole('button', { name: /sending/i })).toBeDisabled()
    const payload = submit.mock.calls[0][0]
    expect(payload).toMatchObject({ name: 'Sridhar Patil', phone: '+919876543210', course: 'java', preferredBatch: 'evening', source: '/contact?utm_source=x' })
    resolve({ ok: true })
    await waitFor(() => expect(push).toHaveBeenCalledWith('/thank-you?name=Sridhar&course=java'))
    // review I-1: the (kept-alive) form is cleared and usable again after success
    expect(screen.getByLabelText(/name/i, { selector: 'input[name="name"]' })).toHaveValue('')
    expect(screen.getByRole('button', { name: /send enquiry/i })).toBeEnabled()
  })

  it('on failure keeps values and offers a WhatsApp fallback', async () => {
    const user = userEvent.setup()
    submit.mockResolvedValue({ ok: false, error: 'network' })
    render(<EnquiryForm />)
    await fillValid(user)
    await user.click(screen.getByRole('button', { name: /send enquiry/i }))
    const alert = await screen.findByRole('alert')
    expect(alert).toHaveTextContent(/something went wrong|could not/i)
    expect(screen.getByLabelText(/^name/i)).toHaveValue('Sridhar Patil')
    expect(screen.getByLabelText(/^phone/i)).toHaveValue('098765-43210')
    const wa = screen.getByRole('link', { name: /send on whatsapp instead/i })
    expect(wa).toHaveAttribute('href', buildWhatsAppLink(site.whatsapp, { name: 'Sridhar Patil', course: 'java' }))
    expect(push).not.toHaveBeenCalled()
    expect(screen.getByRole('button', { name: /send enquiry/i })).toBeEnabled()
  })
})

describe('honeypot autofill (review M-4)', () => {
  it('still submits when the browser autofills the trap; the server decides', async () => {
    const user = userEvent.setup()
    submit.mockResolvedValue({ ok: true })
    render(<EnquiryForm />)
    await fillValid(user)
    const hp = document.querySelector('input[name="vt_hp_field"]') as HTMLInputElement
    fireEvent.change(hp, { target: { value: 'autofilled' } })
    await user.click(screen.getByRole('button', { name: /send enquiry/i }))
    await waitFor(() => expect(submit).toHaveBeenCalledTimes(1))
    expect(submit.mock.calls[0][0]).toMatchObject({ website: 'autofilled' })
  })
})

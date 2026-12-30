import { describe, expect, it, vi } from 'vitest'
import { createHandler, normaliseIndianPhone, validateStudent } from '../../supabase/functions/assess-create-student/handler'

const body = { full_name: 'Asha Patil', email: 'Asha@Example.in', phone: '98765 43210', password: 'secret123', assign_aptitude: true }
const deps = (over: Record<string, unknown> = {}) => ({
  staffIdFromToken: vi.fn(async (t: string) => (t === 'staff' ? 'staff-id' : null)),
  createUser: vi.fn(async () => ({ id: 'new-id' })),
  assignAptitude: vi.fn(async () => {}),
  allowedOrigins: ['https://site.example'],
  ...over,
})
const req = (b: unknown, token?: string) => new Request('https://x/functions/v1/assess-create-student', {
  method: 'POST', headers: { 'content-type': 'application/json', origin: 'https://site.example', ...(token ? { authorization: `Bearer ${token}` } : {}) }, body: JSON.stringify(b),
})

describe('assess-create-student', () => {
  it('normalises phones', () => {
    expect(normaliseIndianPhone('+91 98765 43210')).toBe('+919876543210')
    expect(normaliseIndianPhone('09876543210')).toBe('+919876543210')
    expect(normaliseIndianPhone('12345')).toBeNull()
  })
  it('validates input', () => {
    const v = validateStudent({ ...body, email: 'bad', password: 'short' })
    expect(v.ok).toBe(false)
    if (!v.ok) expect(Object.keys(v.errors).sort()).toEqual(['email', 'password'])
  })
  it('rejects callers who are not staff', async () => {
    const d = deps()
    expect((await createHandler(d)(req(body))).status).toBe(403)
    expect((await createHandler(d)(req(body, 'student'))).status).toBe(403)
    expect(d.createUser).not.toHaveBeenCalled()
  })
  it('creates the user and assigns Test 1 for staff', async () => {
    const d = deps()
    const res = await createHandler(d)(req(body, 'staff'))
    expect(res.status).toBe(200)
    expect(res.headers.get('access-control-allow-origin')).toBe('https://site.example')
    expect(d.createUser).toHaveBeenCalledWith({ full_name: 'Asha Patil', email: 'asha@example.in', phone: '+919876543210', password: 'secret123', assign_aptitude: true }, 'staff-id')
    expect(d.assignAptitude).toHaveBeenCalledWith('new-id')
  })
  it('reports duplicate emails', async () => {
    const res = await createHandler(deps({ createUser: vi.fn(async () => ({ error: 'An account with this email already exists.' })) }))(req(body, 'staff'))
    expect(res.status).toBe(409)
    expect(await res.json()).toMatchObject({ error: 'An account with this email already exists.' })
  })
})

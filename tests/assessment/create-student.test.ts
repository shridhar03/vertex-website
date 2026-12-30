import { describe, expect, it, vi } from 'vitest'
import { createHandler, normaliseIndianPhone, normaliseKey, placeholderEmail, validateStudent, PLACEHOLDER_EMAIL_DOMAIN } from '../../supabase/functions/assess-create-student/handler'

const body = { full_name: 'Asha  Patil', college: ' ybk college ', batch: 'fy  bsc', roll_no: '12a', phone: '98765 43210' }
const norm = { full_name: 'Asha Patil', college: 'YBK COLLEGE', batch: 'FY BSC', roll_no: '12A', phone: '+919876543210' }

const deps = (over: Record<string, unknown> = {}) => ({
  staffIdFromToken: vi.fn(async (t: string) => (t === 'staff' ? 'staff-id' : null)),
  findStudent: vi.fn(async () => null as { user_id: string; phone: string } | null),
  createUser: vi.fn(async () => ({ id: 'new-id' }) as { id: string } | { error: string; exists?: boolean }),
  signInToken: vi.fn(async () => 'hash-123'),
  assignAptitude: vi.fn(async () => {}),
  allowedOrigins: ['https://site.example'],
  ...over,
})
const req = (b: unknown, token?: string) => new Request('https://x/functions/v1/assess-create-student', {
  method: 'POST', headers: { 'content-type': 'application/json', origin: 'https://site.example', ...(token ? { authorization: `Bearer ${token}` } : {}) }, body: JSON.stringify(b),
})
const login = (b: Record<string, unknown> = {}) => req({ ...body, ...b, action: 'login' })

describe('assess-create-student', () => {
  it('normalises phones and keys', () => {
    expect(normaliseIndianPhone('+91 98765 43210')).toBe('+919876543210')
    expect(normaliseIndianPhone('09876543210')).toBe('+919876543210')
    expect(normaliseIndianPhone('12345')).toBeNull()
    expect(normaliseKey('  fy   bsc ')).toBe('FY BSC')
  })
  it('validates every required field', () => {
    const v = validateStudent({ full_name: '', college: '', batch: '', roll_no: '', phone: '1' })
    expect(v.ok).toBe(false)
    if (!v.ok) expect(Object.keys(v.errors).sort()).toEqual(['batch', 'college', 'full_name', 'phone', 'roll_no'])
    const ok = validateStudent(body)
    expect(ok.ok && ok.value).toEqual(norm)
  })
  it('derives the same placeholder email for the same college, batch and roll number', async () => {
    const a = await placeholderEmail(norm)
    expect(a).toBe(await placeholderEmail({ ...norm }))
    expect(a).not.toBe(await placeholderEmail({ ...norm, roll_no: '13A' }))
    expect(a.endsWith(`@${PLACEHOLDER_EMAIL_DOMAIN}`)).toBe(true)
  })
  it('first login creates the student, assigns Test 1 and returns a sign-in token', async () => {
    const d = deps()
    const res = await createHandler(d)(login())
    expect(res.status).toBe(200)
    expect(await res.json()).toEqual({ ok: true, token_hash: 'hash-123' })
    expect(d.staffIdFromToken).not.toHaveBeenCalled()
    expect(d.createUser).toHaveBeenCalledWith(norm, await placeholderEmail(norm), null)
    expect(d.assignAptitude).toHaveBeenCalledWith('new-id', 'login')
    expect(d.signInToken).toHaveBeenCalledWith('new-id')
  })
  it('later logins reuse the account when the mobile matches', async () => {
    const d = deps({ findStudent: vi.fn(async () => ({ user_id: 'old-id', phone: '+919876543210' })) })
    const res = await createHandler(d)(login({ full_name: 'Asha P' }))
    expect(res.status).toBe(200)
    expect(d.createUser).not.toHaveBeenCalled()
    expect(d.signInToken).toHaveBeenCalledWith('old-id')
  })
  it('refuses a login whose mobile does not match the registered one', async () => {
    const d = deps({ findStudent: vi.fn(async () => ({ user_id: 'old-id', phone: '+919999999999' })) })
    const res = await createHandler(d)(login())
    expect(res.status).toBe(409)
    expect(d.signInToken).not.toHaveBeenCalled()
  })
  it('handles two first logins at once', async () => {
    const find = vi.fn().mockResolvedValueOnce(null).mockResolvedValueOnce({ user_id: 'raced-id', phone: '+919876543210' })
    const d = deps({ findStudent: find, createUser: vi.fn(async () => ({ error: 'exists', exists: true })) })
    const res = await createHandler(d)(login())
    expect(res.status).toBe(200)
    expect(d.signInToken).toHaveBeenCalledWith('raced-id')
  })
  it('rejects bad input', async () => {
    expect((await createHandler(deps())(login({ roll_no: '' }))).status).toBe(400)
  })
  it('staff creation needs a staff token and never returns a sign-in token', async () => {
    const d = deps()
    expect((await createHandler(d)(req(body))).status).toBe(403)
    expect((await createHandler(d)(req(body, 'student'))).status).toBe(403)
    expect(d.createUser).not.toHaveBeenCalled()
    const res = await createHandler(d)(req({ ...body, assign_aptitude: true }, 'staff'))
    expect(res.status).toBe(200)
    expect(res.headers.get('access-control-allow-origin')).toBe('https://site.example')
    expect(await res.json()).toEqual({ ok: true, user_id: 'new-id' })
    expect(d.createUser).toHaveBeenCalledWith(norm, expect.stringContaining('@'), 'staff-id')
    expect(d.assignAptitude).toHaveBeenCalledWith('new-id', 'admin')
    expect(d.signInToken).not.toHaveBeenCalled()
  })
  it('staff cannot create a duplicate roll number', async () => {
    const d = deps({ findStudent: vi.fn(async () => ({ user_id: 'old-id', phone: '+919876543210' })) })
    expect((await createHandler(d)(req(body, 'staff'))).status).toBe(409)
  })
})

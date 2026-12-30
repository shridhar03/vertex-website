import { describe, expect, it, vi } from 'vitest'
import { createHandler, normaliseIndianPhone, normaliseKey, placeholderEmail, validateStudent, PLACEHOLDER_EMAIL_DOMAIN } from '../../supabase/functions/assess-create-student/handler'

const body = { full_name: 'Asha  Patil', college: ' ybk college ', batch: 'fy  bsc', roll_no: '12a', phone: '98765 43210', password: 'secret1', password_confirm: 'secret1' }
const norm = { full_name: 'Asha Patil', college: 'YBK COLLEGE', batch: 'FY BSC', roll_no: '12A', phone: '+919876543210', password: 'secret1' }

const deps = (over: Record<string, unknown> = {}) => ({
  staffIdFromToken: vi.fn(async (t: string) => (t === 'staff' ? 'staff-id' : null)),
  findStudent: vi.fn(async () => null as { user_id: string; phone: string } | null),
  phoneTaken: vi.fn(async () => false),
  setPassword: vi.fn(async () => {}),
  createUser: vi.fn(async () => ({ id: 'new-id' }) as { id: string } | { error: string; exists?: boolean }),
  signInToken: vi.fn(async () => 'hash-123'),
  assignAptitude: vi.fn(async () => {}),
  allowedOrigins: ['https://site.example'],
  ...over,
})
const req = (b: unknown, token?: string) => new Request('https://x/functions/v1/assess-create-student', {
  method: 'POST', headers: { 'content-type': 'application/json', origin: 'https://site.example', ...(token ? { authorization: `Bearer ${token}` } : {}) }, body: JSON.stringify(b),
})
const register = (b: Record<string, unknown> = {}) => req({ ...body, ...b, action: 'register' })

describe('assess-create-student', () => {
  it('normalises phones and keys', () => {
    expect(normaliseIndianPhone('+91 98765 43210')).toBe('+919876543210')
    expect(normaliseIndianPhone('09876543210')).toBe('+919876543210')
    expect(normaliseIndianPhone('12345')).toBeNull()
    expect(normaliseKey('  fy   bsc ')).toBe('FY BSC')
  })
  it('validates every required field and the password confirmation', () => {
    const v = validateStudent({ full_name: '', college: '', batch: '', roll_no: '', phone: '1', password: '123' })
    expect(v.ok).toBe(false)
    if (!v.ok) expect(Object.keys(v.errors).sort()).toEqual(['batch', 'college', 'full_name', 'password', 'phone', 'roll_no'])
    const mismatch = validateStudent({ ...body, password_confirm: 'other' })
    expect(!mismatch.ok && mismatch.errors.password_confirm).toBeTruthy()
    const ok = validateStudent(body)
    expect(ok.ok && ok.value).toEqual(norm)
  })
  it('derives one placeholder email per mobile number', async () => {
    const a = await placeholderEmail('+919876543210')
    expect(a).toBe(await placeholderEmail('+919876543210'))
    expect(a).not.toBe(await placeholderEmail('+919876543211'))
    expect(a.endsWith(`@${PLACEHOLDER_EMAIL_DOMAIN}`)).toBe(true)
  })
  it('register creates the student with the password, assigns Test 1 and returns a sign-in token', async () => {
    const d = deps()
    const res = await createHandler(d)(register())
    expect(res.status).toBe(200)
    expect(await res.json()).toEqual({ ok: true, token_hash: 'hash-123' })
    expect(d.staffIdFromToken).not.toHaveBeenCalled()
    expect(d.createUser).toHaveBeenCalledWith(norm, await placeholderEmail(norm.phone), null)
    expect(d.assignAptitude).toHaveBeenCalledWith('new-id', 'login')
  })
  it('register refuses mismatched passwords before creating anything', async () => {
    const d = deps()
    expect((await createHandler(d)(register({ password_confirm: 'nope123' }))).status).toBe(400)
    expect(d.createUser).not.toHaveBeenCalled()
  })
  it('register refuses a roll number or mobile that is already registered', async () => {
    const taken = deps({ findStudent: vi.fn(async () => ({ user_id: 'old', phone: '+919876543210' })) })
    expect((await createHandler(taken)(register())).status).toBe(409)
    const phone = deps({ phoneTaken: vi.fn(async () => true) })
    expect((await createHandler(phone)(register())).status).toBe(409)
    expect(taken.createUser).not.toHaveBeenCalled()
    expect(phone.createUser).not.toHaveBeenCalled()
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
  it('only staff can reset a password', async () => {
    const d = deps()
    expect((await createHandler(d)(req({ action: 'reset_password', user_id: 'u1', password: 'newpass' }))).status).toBe(403)
    expect((await createHandler(d)(req({ action: 'reset_password', user_id: 'u1', password: '123' }, 'staff'))).status).toBe(400)
    expect((await createHandler(d)(req({ action: 'reset_password', user_id: 'u1', password: 'newpass' }, 'staff'))).status).toBe(200)
    expect(d.setPassword).toHaveBeenCalledWith('u1', 'newpass')
  })
})

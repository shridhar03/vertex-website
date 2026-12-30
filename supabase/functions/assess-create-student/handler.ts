/**
 * Creates a student account for the online assessment, already confirmed, so no confirmation email is needed.
 * - Staff (valid staff bearer token): may also assign the aptitude test.
 * - Self sign-up (body.self_signup === true, no staff check): a student creates their own account. Staff emails are
 *   refused here, because a confirmed staff email grants admin rights and must be proven by email instead.
 * Kept free of Deno / npm imports so Vitest can test it; index.ts wires in the Supabase admin client.
 */
export interface NewStudent {
  full_name: string
  email: string
  phone: string
  password: string
  assign_aptitude: boolean
  self_signup: boolean
}

export interface CreateStudentDeps {
  /** Returns the caller's user id if the bearer token is a valid session and that user is staff, else null. */
  staffIdFromToken(token: string): Promise<string | null>
  /** Creates a confirmed auth user; the database trigger creates the assess_students row. Returns the new id. */
  createUser(s: NewStudent, createdBy: string | null): Promise<{ id: string } | { error: string }>
  assignAptitude(userId: string): Promise<void>
  /** True if this email is on the staff list (it must never be created pre-confirmed). */
  isStaffEmail(email: string): Promise<boolean>
  allowedOrigins: string[]
}

export function normaliseIndianPhone(raw: string): string | null {
  if (!/^[\d\s()+-]*$/.test(raw)) return null
  let d = raw.replace(/\D/g, '')
  if (d.length === 12 && d.startsWith('91')) d = d.slice(2)
  else if (d.length === 11 && d.startsWith('0')) d = d.slice(1)
  return /^[6-9]\d{9}$/.test(d) ? `+91${d}` : null
}

export function validateStudent(body: unknown): { ok: true; value: NewStudent } | { ok: false; errors: Record<string, string> } {
  const b = (body ?? {}) as Record<string, unknown>
  const str = (k: string) => (typeof b[k] === 'string' ? (b[k] as string).trim() : '')
  const errors: Record<string, string> = {}
  const full_name = str('full_name')
  const email = str('email').toLowerCase()
  const phone = normaliseIndianPhone(str('phone'))
  const password = typeof b.password === 'string' ? b.password : ''
  if (full_name.length < 2 || full_name.length > 80) errors.full_name = 'Enter the student’s full name.'
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 254) errors.email = 'Enter a valid email address.'
  if (!phone) errors.phone = 'Enter a valid 10-digit Indian mobile number.'
  if (password.length < 8 || password.length > 72) errors.password = 'Password must be 8 to 72 characters.'
  if (Object.keys(errors).length) return { ok: false, errors }
  return { ok: true, value: { full_name, email, phone: phone!, password, assign_aptitude: b.assign_aptitude === true, self_signup: b.self_signup === true } }
}

export function createHandler(deps: CreateStudentDeps) {
  return async function handler(req: Request): Promise<Response> {
    const origin = req.headers.get('origin')
    const cors: Record<string, string> = {
      'access-control-allow-headers': 'authorization, apikey, content-type, x-client-info',
      'access-control-allow-methods': 'POST, OPTIONS',
      vary: 'Origin',
    }
    if (origin && deps.allowedOrigins.includes(origin)) cors['access-control-allow-origin'] = origin
    const json = (status: number, body: unknown) =>
      new Response(JSON.stringify(body), { status, headers: { ...cors, 'content-type': 'application/json' } })

    if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: cors })
    if (req.method !== 'POST') return json(405, { ok: false, error: 'method_not_allowed' })

    let body: unknown
    try { body = await req.json() } catch { return json(400, { ok: false, error: 'Invalid JSON.' }) }
    const v = validateStudent(body)
    if (!v.ok) return json(400, { ok: false, errors: v.errors })

    let staffId: string | null = null
    if (!v.value.self_signup) {
      const token = (req.headers.get('authorization') ?? '').replace(/^Bearer\s+/i, '')
      staffId = token ? await deps.staffIdFromToken(token) : null
      if (!staffId) return json(403, { ok: false, error: 'Only staff can create student accounts.' })
    }
    if (await deps.isStaffEmail(v.value.email)) {
      return json(409, { ok: false, error: 'This is a staff email. Use Forgot password to set its password, then sign in.' })
    }

    const created = await deps.createUser(v.value, staffId)
    if ('error' in created) return json(409, { ok: false, error: created.error })
    if (staffId && v.value.assign_aptitude) await deps.assignAptitude(created.id)
    return json(200, { ok: true, user_id: created.id })
  }
}

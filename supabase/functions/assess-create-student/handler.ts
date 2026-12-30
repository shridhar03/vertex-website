/**
 * Student accounts for the online assessment. Students have no email or password: they are identified by
 * college + batch + roll number, and must give the same mobile number each time.
 *
 * - action "login" (public): finds or creates the student, assigns Test 1, and returns a one-time sign-in token
 *   (a magic-link token hash that is never emailed). The browser exchanges it for a session with verifyOtp.
 * - default (staff only, valid staff bearer token): creates a student in advance, optionally assigning Test 1.
 *
 * Kept free of Deno / npm imports so Vitest can test it; index.ts wires in the Supabase admin client.
 */
export interface Student {
  full_name: string
  college: string
  batch: string
  roll_no: string
  phone: string
}

export interface StudentDeps {
  /** Returns the caller's user id if the bearer token is a valid session and that user is staff, else null. */
  staffIdFromToken(token: string): Promise<string | null>
  /** Looks up a student by the normalised college + batch + roll number. */
  findStudent(s: Student): Promise<{ user_id: string; phone: string } | null>
  /** Creates a confirmed auth user with the placeholder email; the database trigger creates the student row. */
  createUser(s: Student, email: string, createdBy: string | null): Promise<{ id: string } | { error: string; exists?: boolean }>
  /** A one-time sign-in token hash for this user (nothing is emailed). */
  signInToken(userId: string): Promise<string>
  assignAptitude(userId: string, source: 'admin' | 'login'): Promise<void>
  allowedOrigins: string[]
}

export const PLACEHOLDER_EMAIL_DOMAIN = 'students.vertextechnologiesatara.online'

export function normaliseIndianPhone(raw: string): string | null {
  if (!/^[\d\s()+-]*$/.test(raw)) return null
  let d = raw.replace(/\D/g, '')
  if (d.length === 12 && d.startsWith('91')) d = d.slice(2)
  else if (d.length === 11 && d.startsWith('0')) d = d.slice(1)
  return /^[6-9]\d{9}$/.test(d) ? `+91${d}` : null
}

/** Trim, collapse spaces and upper-case, so "fy  bsc " and "FY BSC" are the same batch. */
export function normaliseKey(raw: string): string {
  return raw.trim().replace(/\s+/g, ' ').toUpperCase()
}

export function validateStudent(body: unknown): { ok: true; value: Student } | { ok: false; errors: Record<string, string> } {
  const b = (body ?? {}) as Record<string, unknown>
  const str = (k: string) => (typeof b[k] === 'string' ? (b[k] as string).trim().replace(/\s+/g, ' ') : '')
  const errors: Record<string, string> = {}
  const full_name = str('full_name')
  const college = normaliseKey(str('college'))
  const batch = normaliseKey(str('batch'))
  const roll_no = normaliseKey(str('roll_no'))
  const phone = normaliseIndianPhone(str('phone'))
  if (full_name.length < 2 || full_name.length > 80) errors.full_name = 'Enter your full name.'
  if (college.length < 2 || college.length > 120) errors.college = 'Enter your college name.'
  if (batch.length < 1 || batch.length > 40) errors.batch = 'Enter your batch.'
  if (roll_no.length < 1 || roll_no.length > 20) errors.roll_no = 'Enter your roll number.'
  if (!phone) errors.phone = 'Enter a valid 10-digit mobile number.'
  if (Object.keys(errors).length) return { ok: false, errors }
  return { ok: true, value: { full_name, college, batch, roll_no, phone: phone! } }
}

/** Stable placeholder email for a student, derived from college + batch + roll number. Never receives mail. */
export async function placeholderEmail(s: Pick<Student, 'college' | 'batch' | 'roll_no'>): Promise<string> {
  const data = new TextEncoder().encode(`${s.college}|${s.batch}|${s.roll_no}`)
  const hash = new Uint8Array(await crypto.subtle.digest('SHA-256', data))
  const hex = Array.from(hash.slice(0, 12), (x) => x.toString(16).padStart(2, '0')).join('')
  return `s-${hex}@${PLACEHOLDER_EMAIL_DOMAIN}`
}

const MISMATCH = 'This roll number is already registered with a different mobile number. Check your details, or contact the institute.'

export function createHandler(deps: StudentDeps) {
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

    let body: Record<string, unknown>
    try { body = (await req.json()) ?? {} } catch { return json(400, { ok: false, error: 'Invalid JSON.' }) }
    const v = validateStudent(body)
    if (!v.ok) return json(400, { ok: false, errors: v.errors })
    const s = v.value
    const isLogin = body.action === 'login'

    let staffId: string | null = null
    if (!isLogin) {
      const token = (req.headers.get('authorization') ?? '').replace(/^Bearer\s+/i, '')
      staffId = token ? await deps.staffIdFromToken(token) : null
      if (!staffId) return json(403, { ok: false, error: 'Only staff can create student accounts.' })
    }

    let existing = await deps.findStudent(s)
    if (existing && !isLogin) return json(409, { ok: false, error: 'A student with this college, batch and roll number already exists.' })
    let userId: string
    if (existing) {
      if (existing.phone !== s.phone) return json(409, { ok: false, error: MISMATCH })
      userId = existing.user_id
    } else {
      const created = await deps.createUser(s, await placeholderEmail(s), staffId)
      if ('error' in created) {
        // Two first logins at once: the other request created the account; use it.
        existing = created.exists && isLogin ? await deps.findStudent(s) : null
        if (!existing) return json(409, { ok: false, error: created.error })
        if (existing.phone !== s.phone) return json(409, { ok: false, error: MISMATCH })
        userId = existing.user_id
      } else {
        userId = created.id
      }
    }

    if (isLogin) {
      await deps.assignAptitude(userId, 'login')
      return json(200, { ok: true, token_hash: await deps.signInToken(userId) })
    }
    if (body.assign_aptitude === true) await deps.assignAptitude(userId, 'admin')
    return json(200, { ok: true, user_id: userId })
  }
}

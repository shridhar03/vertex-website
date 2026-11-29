import { enquirySchema } from '../_shared/schema.ts'

export interface LeadRow {
  name: string
  phone: string
  email: string | null
  course: string
  preferred_batch: string
  source: string | null
  ip_hash: string
}

export interface HandlerDeps {
  insertLead(row: LeadRow): Promise<void>
  recentLeadExists(phone: string, course: string, sinceIso: string): Promise<boolean>
  countRecentByIp(ipHash: string, sinceIso: string): Promise<number>
  now(): Date
  hashIp(ip: string): Promise<string>
  /** Origins allowed by CORS (from ALLOWED_ORIGIN, plus localhost). */
  allowedOrigins: string[]
}

const WINDOW_MS = 10 * 60 * 1000
const RATE_LIMIT = 5

export function createHandler(deps: HandlerDeps) {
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
    try {
      body = await req.json()
    } catch {
      return json(400, { ok: false, errors: { _form: ['Invalid JSON.'] } })
    }

    // Honeypot: pretend success, store nothing.
    const hp = (body as { website?: unknown } | null)?.website
    if (typeof hp === 'string' && hp.trim() !== '') return json(200, { ok: true })

    const parsed = enquirySchema.safeParse(body)
    if (!parsed.success) {
      const errors: Record<string, string[]> = {}
      for (const issue of parsed.error.issues) {
        const key = String(issue.path[0] ?? '_form')
        ;(errors[key] ??= []).push(issue.message)
      }
      return json(400, { ok: false, errors })
    }
    const e = parsed.data

    try {
      const sinceIso = new Date(deps.now().getTime() - WINDOW_MS).toISOString()
      const ip = clientIp(req)
      const ipHash = await deps.hashIp(ip)

      if ((await deps.countRecentByIp(ipHash, sinceIso)) >= RATE_LIMIT) {
        return json(429, { ok: false, error: 'rate_limited' })
      }
      if (await deps.recentLeadExists(e.phone, e.course, sinceIso)) return json(200, { ok: true })

      await deps.insertLead({
        name: e.name,
        phone: e.phone,
        email: e.email ?? null,
        course: e.course,
        preferred_batch: e.preferredBatch,
        source: e.source || null,
        ip_hash: ipHash,
      })
      return json(200, { ok: true })
    } catch {
      return json(500, { ok: false, error: 'server' })
    }
  }
}

/**
 * Client IP for rate limiting. Prefer headers set by the edge itself; a caller can prepend anything to
 * X-Forwarded-For, so from that header we only trust the right-most hop (added by the nearest proxy).
 */
export function clientIp(req: Request): string {
  const cf = req.headers.get('cf-connecting-ip')?.trim()
  if (cf) return cf
  const real = req.headers.get('x-real-ip')?.trim()
  if (real) return real
  const hops = (req.headers.get('x-forwarded-for') ?? '').split(',').map((h) => h.trim()).filter(Boolean)
  return hops.at(-1) ?? 'unknown'
}

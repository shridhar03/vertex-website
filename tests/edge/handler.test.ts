import { describe, it, expect, vi, beforeEach } from 'vitest'

// The deployed copy imports zod via `npm:zod@4`, which Vitest cannot resolve: use the source schema instead.
vi.mock('../../supabase/functions/_shared/schema.ts', async () => await import('@/lib/enquiry/schema'))

import { createHandler } from '../../supabase/functions/submit-enquiry/handler'

const valid = {
  name: 'Sridhar',
  phone: '098765-43210',
  email: '',
  course: 'python',
  preferredBatch: 'morning',
  consent: true,
  source: '/contact',
  website: '',
}

function makeDeps(over: Record<string, unknown> = {}) {
  return {
    insertLead: vi.fn(async () => {}),
    recentLeadExists: vi.fn(async () => false),
    countRecentByIp: vi.fn(async () => 0),
    now: () => new Date('2026-11-29T10:00:00Z'),
    hashIp: vi.fn(async (ip: string) => `hash:${ip}`),
    allowedOrigins: ['https://vertex.example'],
    ...over,
  }
}

function req(body: unknown, init: { method?: string; origin?: string; ip?: string } = {}) {
  const headers: Record<string, string> = { 'content-type': 'application/json' }
  if (init.origin) headers.origin = init.origin
  headers['cf-connecting-ip'] = init.ip ?? '1.2.3.4'
  return new Request('https://x.supabase.co/functions/v1/submit-enquiry', {
    method: init.method ?? 'POST',
    headers,
    body: init.method === 'OPTIONS' || init.method === 'GET' ? undefined : typeof body === 'string' ? body : JSON.stringify(body),
  })
}

let deps: ReturnType<typeof makeDeps>
beforeEach(() => {
  deps = makeDeps()
})

describe('submit-enquiry handler', () => {
  it('valid enquiry -> 200 and one insert with normalised phone', async () => {
    const res = await createHandler(deps)(req(valid))
    expect(res.status).toBe(200)
    expect(await res.json()).toEqual({ ok: true })
    expect(deps.insertLead).toHaveBeenCalledTimes(1)
    const row = (deps.insertLead.mock.calls[0] as unknown[])[0] as Record<string, unknown>
    expect(row).toMatchObject({
      name: 'Sridhar',
      phone: '+919876543210',
      course: 'python',
      preferred_batch: 'morning',
      source: '/contact',
      ip_hash: 'hash:1.2.3.4',
    })
    expect(row.email ?? null).toBeNull()
  })

  it('invalid -> 400 with field errors and no insert', async () => {
    const res = await createHandler(deps)(req({ ...valid, phone: '12345' }))
    expect(res.status).toBe(400)
    const json = await res.json()
    expect(json.ok).toBe(false)
    expect(json.errors.phone).toBeTruthy()
    expect(deps.insertLead).not.toHaveBeenCalled()
  })

  it('malformed JSON -> 400', async () => {
    const res = await createHandler(deps)(req('{nope'))
    expect(res.status).toBe(400)
    expect(deps.insertLead).not.toHaveBeenCalled()
  })

  it('honeypot -> silent 200 and no insert', async () => {
    const res = await createHandler(deps)(req({ ...valid, website: 'http://spam' }))
    expect(res.status).toBe(200)
    expect(await res.json()).toEqual({ ok: true })
    expect(deps.insertLead).not.toHaveBeenCalled()
  })

  it('6th request from the same ip in 10 minutes -> 429', async () => {
    deps = makeDeps({ countRecentByIp: vi.fn(async () => 5) })
    const res = await createHandler(deps)(req(valid))
    expect(res.status).toBe(429)
    expect(await res.json()).toEqual({ ok: false, error: 'rate_limited' })
    expect(deps.insertLead).not.toHaveBeenCalled()
    const since = (deps.countRecentByIp.mock.calls[0] as unknown[])[1]
    expect(since).toBe('2026-11-29T09:50:00.000Z')
  })

  it('4 prior requests still allowed', async () => {
    deps = makeDeps({ countRecentByIp: vi.fn(async () => 4) })
    expect((await createHandler(deps)(req(valid))).status).toBe(200)
    expect(deps.insertLead).toHaveBeenCalledTimes(1)
  })

  it('same phone + course within 10 minutes -> 200 without a second insert', async () => {
    deps = makeDeps({ recentLeadExists: vi.fn(async () => true) })
    const res = await createHandler(deps)(req(valid))
    expect(res.status).toBe(200)
    expect(await res.json()).toEqual({ ok: true })
    expect(deps.insertLead).not.toHaveBeenCalled()
    expect(deps.recentLeadExists).toHaveBeenCalledWith('+919876543210', 'python', '2026-11-29T09:50:00.000Z')
  })

  it('insert failure -> 500', async () => {
    deps = makeDeps({ insertLead: vi.fn(async () => { throw new Error('db') }) })
    const res = await createHandler(deps)(req(valid))
    expect(res.status).toBe(500)
    expect(await res.json()).toEqual({ ok: false, error: 'server' })
  })

  it('OPTIONS -> 204 with CORS for an allowed origin only', async () => {
    const ok = await createHandler(deps)(req(null, { method: 'OPTIONS', origin: 'https://vertex.example' }))
    expect(ok.status).toBe(204)
    expect(ok.headers.get('access-control-allow-origin')).toBe('https://vertex.example')
    expect(ok.headers.get('access-control-allow-headers')).toMatch(/authorization/i)
    const bad = await createHandler(deps)(req(null, { method: 'OPTIONS', origin: 'https://evil.example' }))
    expect(bad.status).toBe(204)
    expect(bad.headers.get('access-control-allow-origin')).toBeNull()
  })

  it('POST responses carry CORS only for allowed origins', async () => {
    const ok = await createHandler(deps)(req(valid, { origin: 'https://vertex.example' }))
    expect(ok.headers.get('access-control-allow-origin')).toBe('https://vertex.example')
    const bad = await createHandler(deps)(req(valid, { origin: 'https://evil.example' }))
    expect(bad.headers.get('access-control-allow-origin')).toBeNull()
  })

  it('non-POST -> 405', async () => {
    const res = await createHandler(deps)(req(null, { method: 'GET' }))
    expect(res.status).toBe(405)
  })
})

describe('clientIp (review I-3)', async () => {
  const { clientIp } = await import('../../supabase/functions/submit-enquiry/handler')
  const req = (h: Record<string, string>) => new Request('https://x/', { headers: h })
  it('prefers cf-connecting-ip over a spoofable X-Forwarded-For', () => {
    expect(clientIp(req({ 'x-forwarded-for': '1.1.1.1, 9.9.9.9', 'cf-connecting-ip': '5.5.5.5' }))).toBe('5.5.5.5')
  })
  it('uses x-real-ip next', () => {
    expect(clientIp(req({ 'x-forwarded-for': '1.1.1.1', 'x-real-ip': '6.6.6.6' }))).toBe('6.6.6.6')
  })
  it('takes the right-most XFF hop, not the caller-controlled first one', () => {
    expect(clientIp(req({ 'x-forwarded-for': 'spoofed, 7.7.7.7' }))).toBe('7.7.7.7')
  })
  it('falls back to unknown', () => {
    expect(clientIp(req({}))).toBe('unknown')
  })
})

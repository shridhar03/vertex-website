import { describe, it, expect, vi, afterEach } from 'vitest'
import { submitEnquiry } from '@/lib/enquiry/submit'

const e = { name: 'A B', phone: '+919876543210', course: 'python', preferredBatch: 'morning', consent: true, source: '/', website: '' } as const

afterEach(() => {
  vi.unstubAllEnvs()
  vi.unstubAllGlobals()
})

describe('submitEnquiry', () => {
  it('returns not_configured (no throw) without a Supabase URL', async () => {
    vi.stubEnv('NEXT_PUBLIC_SUPABASE_URL', '')
    expect(await submitEnquiry({ ...e })).toEqual({ ok: false, error: 'not_configured' })
  })

  it('posts to the edge function with the publishable key', async () => {
    vi.stubEnv('NEXT_PUBLIC_SUPABASE_URL', 'https://p.supabase.co')
    vi.stubEnv('NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY', 'pk_test')
    const f = vi.fn(async () => new Response(JSON.stringify({ ok: true }), { status: 200 }))
    vi.stubGlobal('fetch', f)
    expect(await submitEnquiry({ ...e })).toEqual({ ok: true })
    const [url, init] = f.mock.calls[0] as unknown as [string, RequestInit]
    expect(url).toBe('https://p.supabase.co/functions/v1/submit-enquiry')
    expect(init.headers).toMatchObject({ authorization: 'Bearer pk_test', apikey: 'pk_test' })
  })

  it('maps network errors and non-ok responses to ok:false', async () => {
    vi.stubEnv('NEXT_PUBLIC_SUPABASE_URL', 'https://p.supabase.co')
    vi.stubGlobal('fetch', vi.fn(async () => { throw new Error('offline') }))
    expect(await submitEnquiry({ ...e })).toEqual({ ok: false, error: 'network' })
    vi.stubGlobal('fetch', vi.fn(async () => new Response(JSON.stringify({ ok: false, error: 'rate_limited' }), { status: 429 })))
    expect(await submitEnquiry({ ...e })).toEqual({ ok: false, error: 'rate_limited' })
  })
})

describe('submitEnquiry timeout (review I-2)', () => {
  it('returns timeout instead of hanging when the request is aborted by the timeout signal', async () => {
    const { submitEnquiry } = await import('@/lib/enquiry/submit')
    vi.stubEnv('NEXT_PUBLIC_SUPABASE_URL', 'https://x.supabase.co')
    const fetchMock = vi.fn((_url: string, init: RequestInit) =>
      new Promise((_resolve, reject) => {
        init.signal?.addEventListener('abort', () => reject(Object.assign(new Error('t'), { name: 'TimeoutError' })))
      }),
    )
    vi.stubGlobal('fetch', fetchMock)
    const realTimeout = AbortSignal.timeout
    AbortSignal.timeout = () => realTimeout.call(AbortSignal, 5)
    try {
      await expect(submitEnquiry({ name: 'Asha' })).resolves.toEqual({ ok: false, error: 'timeout' })
    } finally {
      AbortSignal.timeout = realTimeout
      vi.unstubAllGlobals()
      vi.unstubAllEnvs()
    }
  })
})

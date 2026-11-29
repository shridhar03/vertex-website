import type { EnquiryInput } from './schema'

export type SubmitResult = { ok: true } | { ok: false; error: string }

/** Posts an enquiry to the Supabase Edge Function. Never throws. */
export async function submitEnquiry(e: EnquiryInput | Record<string, unknown>): Promise<SubmitResult> {
  const base = process.env.NEXT_PUBLIC_SUPABASE_URL
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY
  if (!base) return { ok: false, error: 'not_configured' }
  try {
    const res = await fetch(`${base.replace(/\/$/, '')}/functions/v1/submit-enquiry`, {
      method: 'POST',
      headers: {
        'content-type': 'application/json',
        ...(key ? { authorization: `Bearer ${key}`, apikey: key } : {}),
      },
      body: JSON.stringify(e),
    })
    const data = (await res.json().catch(() => null)) as { ok?: boolean; error?: string } | null
    if (res.ok && data?.ok) return { ok: true }
    return { ok: false, error: data?.error ?? 'server' }
  } catch {
    return { ok: false, error: 'network' }
  }
}

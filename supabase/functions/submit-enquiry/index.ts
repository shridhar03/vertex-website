/* eslint-disable @typescript-eslint/ban-ts-comment */
// @ts-nocheck -- Deno runtime file (npm: specifiers, Deno global); not type-checked by the Next.js tsconfig.
import { createClient } from 'npm:@supabase/supabase-js@2'
import { createHandler } from './handler.ts'

const supabase = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!, {
  auth: { persistSession: false },
})

const allowedOrigins = [
  ...(Deno.env.get('ALLOWED_ORIGIN') ?? '').split(',').map((s) => s.trim()).filter(Boolean),
  'http://localhost:3000',
  // GitHub Pages preview (origins are public, not secrets)
  'https://shridhar03.github.io',
]

async function sha256Hex(input: string): Promise<string> {
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(input))
  return Array.from(new Uint8Array(buf), (b) => b.toString(16).padStart(2, '0')).join('')
}

const handler = createHandler({
  allowedOrigins,
  now: () => new Date(),
  hashIp: (ip) => sha256Hex(ip + (Deno.env.get('IP_SALT') ?? '')),
  async insertLead(row) {
    const { error } = await supabase.from('leads').insert(row)
    if (error) throw error
  },
  async recentLeadExists(phone, course, sinceIso) {
    const { count, error } = await supabase
      .from('leads')
      .select('id', { count: 'exact', head: true })
      .eq('phone', phone)
      .eq('course', course)
      .gte('created_at', sinceIso)
    if (error) throw error
    return (count ?? 0) > 0
  },
  async countRecentByIp(ipHash, sinceIso) {
    const { count, error } = await supabase
      .from('leads')
      .select('id', { count: 'exact', head: true })
      .eq('ip_hash', ipHash)
      .gte('created_at', sinceIso)
    if (error) throw error
    return count ?? 0
  },
})

Deno.serve(handler)

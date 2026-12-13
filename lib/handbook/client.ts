'use client'
import { createClient, type SupabaseClient } from '@supabase/supabase-js'

let client: SupabaseClient | null | undefined

/** Browser Supabase client with a persisted session. Null when the site has no Supabase config. */
export function handbookClient(): SupabaseClient | null {
  if (client !== undefined) return client
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY
  client = url && key ? createClient(url, key, { auth: { persistSession: true, autoRefreshToken: true } }) : null
  return client
}

/** Absolute URL of a site page, base-path safe (GitHub Pages serves under /vertex-website). */
export function siteHref(path: string) {
  const base = process.env.NEXT_PUBLIC_BASE_PATH ?? ''
  return `${window.location.origin}${base}${path}`
}

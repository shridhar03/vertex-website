'use client'
import { useEffect, useState } from 'react'
import type { Session } from '@supabase/supabase-js'
import { handbookClient } from '@/lib/handbook/client'

/** Supabase client and the current auth session (shared with Vertex Tech School accounts). */
export function useAssessSession() {
  const sb = handbookClient()
  const [session, setSession] = useState<Session | null>(null)
  const [loading, setLoading] = useState(() => sb !== null)
  useEffect(() => {
    if (!sb) return
    sb.auth.getSession().then(({ data }) => { setSession(data.session); setLoading(false) })
    const { data: sub } = sb.auth.onAuthStateChange((_e, s) => setSession(s))
    return () => sub.subscription.unsubscribe()
  }, [sb])
  return { sb, session, loading }
}

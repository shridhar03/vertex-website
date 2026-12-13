'use client'
import { useCallback, useEffect, useState } from 'react'
import type { Session } from '@supabase/supabase-js'
import { handbookClient } from '@/lib/handbook/client'
import type { AccessRow } from '@/lib/handbook/access'

/** Current auth session plus the signed-in student's access row. */
export function useHandbookSession() {
  const sb = handbookClient()
  const [session, setSession] = useState<Session | null>(null)
  const [row, setRow] = useState<AccessRow | null>(null)
  const [loading, setLoading] = useState(() => sb !== null)

  const refresh = useCallback(async (s: Session | null) => {
    if (!sb || !s) { setRow(null); setLoading(false); return }
    const { data } = await sb.from('handbook_access').select('*').eq('user_id', s.user.id).maybeSingle()
    setRow((data as AccessRow | null) ?? null)
    setLoading(false)
  }, [sb])

  useEffect(() => {
    if (!sb) return
    sb.auth.getSession().then(({ data }) => { setSession(data.session); refresh(data.session) })
    const { data: sub } = sb.auth.onAuthStateChange((_e, s) => { setSession(s); refresh(s) })
    return () => sub.subscription.unsubscribe()
  }, [sb, refresh])

  return { sb, session, row, loading, reload: () => refresh(session) }
}

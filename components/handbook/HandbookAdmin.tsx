'use client'
import { useCallback, useEffect, useState } from 'react'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { accessState, formatDate, type AccessRow } from '@/lib/handbook/access'
import { useHandbookSession } from './useHandbookSession'

/** Staff page: approve or reject payment requests. Only rows in handbook_admins can see or change anything (RLS + RPC check). */
export function HandbookAdmin() {
  const { sb, session, loading } = useHandbookSession()
  const [isAdmin, setIsAdmin] = useState<boolean | null>(null)
  const [rows, setRows] = useState<AccessRow[]>([])
  const [filter, setFilter] = useState<'pending' | 'all'>('pending')
  const [msg, setMsg] = useState<string | null>(null)

  const load = useCallback(async () => {
    if (!sb || !session) return
    const { data: admin } = await sb.rpc('is_handbook_admin')
    setIsAdmin(Boolean(admin))
    if (!admin) return
    let q = sb.from('handbook_access').select('*').order('created_at', { ascending: false })
    if (filter === 'pending') q = q.eq('status', 'pending')
    const { data } = await q
    setRows((data ?? []) as AccessRow[])
  }, [sb, session, filter])

  useEffect(() => {
    const t = setTimeout(load, 0)
    return () => clearTimeout(t)
  }, [load])

  async function act(r: AccessRow, status: 'approved' | 'rejected') {
    if (!sb) return
    const note = status === 'rejected' ? window.prompt('Reason shown to the student (optional)') ?? undefined : undefined
    const { error } = await sb.rpc('set_handbook_status', { target: r.user_id, new_status: status, staff_note: note ?? null })
    setMsg(error ? error.message : `${r.full_name}: ${status}`)
    load()
  }

  if (loading) return <div className="min-h-64" aria-busy="true" />
  if (!session) return <p>Please <Link className="text-brand underline" href="/handbook/account">sign in</Link> with a staff account.</p>
  if (isAdmin === false) return <p>This account is not a Vertex Tech School admin.</p>

  return (
    <div className="grid gap-6">
      <div className="flex flex-wrap items-center gap-3">
        <Button size="sm" variant={filter === 'pending' ? 'primary' : 'ghost'} onClick={() => setFilter('pending')}>Pending</Button>
        <Button size="sm" variant={filter === 'all' ? 'primary' : 'ghost'} onClick={() => setFilter('all')}>All</Button>
        {msg && <p role="status" className="text-sm text-muted-foreground">{msg}</p>}
      </div>
      {!rows.length ? <p className="text-muted-foreground">No requests.</p> : (
        <div className="overflow-x-auto rounded-[var(--radius-lg)] border border-border">
          <table className="w-full text-sm">
            <thead className="bg-muted text-left"><tr>{['Student', 'Phone', 'Course', 'Payment ref', 'Requested', 'Status', ''].map((h) => <th key={h} className="p-3">{h}</th>)}</tr></thead>
            <tbody>{rows.map((r) => {
              const s = accessState(r)
              return (
                <tr key={r.user_id} className="border-t border-border">
                  <td className="p-3">{r.full_name}</td><td className="p-3">{r.phone}</td><td className="p-3">{r.course}</td>
                  <td className="p-3 font-mono">{r.payment_reference}</td><td className="p-3">{formatDate(r.created_at)}</td>
                  <td className="p-3">{s.kind === 'active' ? `active until ${formatDate(r.expires_at)}` : s.kind}</td>
                  <td className="p-3 whitespace-nowrap">
                    {r.status !== 'approved' && <Button size="sm" onClick={() => act(r, 'approved')}>Approve</Button>}{' '}
                    {r.status !== 'rejected' && <Button size="sm" variant="ghost" onClick={() => act(r, 'rejected')}>{r.status === 'approved' ? 'Revoke' : 'Reject'}</Button>}
                  </td>
                </tr>)
            })}</tbody>
          </table>
        </div>
      )}
    </div>
  )
}

'use client'
import Link from 'next/link'
import { useState, type FormEvent } from 'react'
import { Button } from '@/components/ui/button'
import { Input, NativeSelect } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { siteHref } from '@/lib/handbook/client'
import { accessState, BATCH_START, formatDate } from '@/lib/handbook/access'
import { site } from '@/content/site'
import { useHandbookSession } from './useHandbookSession'

const card = 'rounded-[var(--radius-lg)] border border-border bg-card p-6 md:p-8'

export function HandbookAccount() {
  const { sb, session, row, loading, reload } = useHandbookSession()
  const [mode, setMode] = useState<'signup' | 'signin'>('signup')
  const [msg, setMsg] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)

  if (!sb) return <p className={card}>Accounts are not available right now. Please contact us on WhatsApp.</p>
  if (loading) return <div className="min-h-64" aria-busy="true" />

  async function onAuth(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    if (!sb) return
    const f = new FormData(e.currentTarget)
    const email = String(f.get('email')), password = String(f.get('password'))
    setBusy(true); setMsg(null)
    const { data, error } = mode === 'signup'
      ? await sb.auth.signUp({ email, password, options: { emailRedirectTo: siteHref('/handbook/account/') } })
      : await sb.auth.signInWithPassword({ email, password })
    setBusy(false)
    if (error) return setMsg(error.message)
    if (mode === 'signup' && !data.session) setMsg('Account created. Check your email to confirm it, then sign in.')
  }

  async function onRequest(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    if (!sb || !session) return
    const f = new FormData(e.currentTarget)
    const payload = {
      user_id: session.user.id,
      full_name: String(f.get('full_name')).trim(),
      phone: String(f.get('phone')).trim(),
      course: String(f.get('course')),
      payment_reference: String(f.get('payment_reference')).trim(),
    }
    setBusy(true); setMsg(null)
    const { error } = row
      ? await sb.from('handbook_access').update(payload).eq('user_id', session.user.id)
      : await sb.from('handbook_access').insert(payload)
    setBusy(false)
    if (error) return setMsg('Please check your details: ' + error.message)
    reload()
  }

  if (!session) {
    return (
      <form onSubmit={onAuth} className={`${card} grid gap-5 max-w-md`} aria-labelledby="auth-h">
        <h2 id="auth-h" className="text-h3 font-heading">{mode === 'signup' ? 'Create your student account' : 'Sign in'}</h2>
        <div className="grid gap-2"><Label htmlFor="email">Email</Label><Input id="email" name="email" type="email" required autoComplete="email" /></div>
        <div className="grid gap-2"><Label htmlFor="password">Password</Label><Input id="password" name="password" type="password" required minLength={8} autoComplete={mode === 'signup' ? 'new-password' : 'current-password'} /></div>
        {msg && <p role="status" className="text-sm text-muted-foreground">{msg}</p>}
        <Button type="submit" disabled={busy}>{mode === 'signup' ? 'Create account' : 'Sign in'}</Button>
        <Button type="button" variant="link" onClick={() => { setMode(mode === 'signup' ? 'signin' : 'signup'); setMsg(null) }}>
          {mode === 'signup' ? 'Already have an account? Sign in' : 'New here? Create an account'}
        </Button>
      </form>
    )
  }

  const s = accessState(row)
  const signOut = <Button variant="ghost" size="sm" onClick={() => sb.auth.signOut()}>Sign out</Button>

  if (s.kind === 'active') {
    return (
      <div className={`${card} grid gap-4 max-w-xl`}>
        <p className="eyebrow">Subscription active</p>
        <h2 className="text-h3 font-heading">Welcome, {s.row.full_name}</h2>
        <p className="text-muted-foreground">Your Vertex Tech School access runs until <strong className="text-foreground">{formatDate(s.row.expires_at)}</strong> ({s.daysLeft} days left).</p>
        <div className="flex flex-wrap gap-3"><Button asChild><Link href="/handbook/read">Start learning</Link></Button>{signOut}</div>
      </div>
    )
  }

  const status =
    s.kind === 'pending' ? <p role="status">Your payment is being verified. Access opens as soon as it is approved, usually within one working day.</p>
    : s.kind === 'rejected' ? <p role="status">We could not verify this payment{s.row.note ? `: ${s.row.note}` : ''}. Please check the reference below and submit again.</p>
    : s.kind === 'expired' ? <p role="status">Your one-year access ended on {formatDate(s.row.expires_at)}. Contact us to renew.</p>
    : <p>Pay the fee at the institute or by UPI, then enter the payment reference below. Batches for Python and Java start on {BATCH_START}.</p>

  return (
    <div className="grid gap-6 max-w-xl">
      <div className={`${card} grid gap-3`}>
        <p className="eyebrow">{s.kind === 'none' ? 'Step 2 of 3: payment' : `Status: ${s.kind}`}</p>
        <div className="text-muted-foreground">{status}</div>
        <p className="text-sm text-muted-foreground">Questions? WhatsApp us at {site.phone}.</p>
        <div>{signOut}</div>
      </div>
      {(s.kind === 'none' || s.kind === 'rejected' || s.kind === 'pending') && (
        <form onSubmit={onRequest} className={`${card} grid gap-5`} aria-labelledby="req-h">
          <h2 id="req-h" className="text-h3 font-heading">{s.kind === 'none' ? 'Request Vertex Tech School access' : 'Update your details'}</h2>
          <div className="grid gap-2"><Label htmlFor="full_name">Full name</Label><Input id="full_name" name="full_name" required minLength={2} maxLength={80} defaultValue={row?.full_name} /></div>
          <div className="grid gap-2"><Label htmlFor="phone">Phone (WhatsApp)</Label><Input id="phone" name="phone" required inputMode="tel" pattern="\+?[0-9 ]{10,15}" defaultValue={row?.phone} /></div>
          <div className="grid gap-2"><Label htmlFor="course">Course</Label>
            <NativeSelect id="course" name="course" defaultValue={row?.course ?? 'python'}>
              <option value="python">Python Full Stack</option><option value="java">Java Full Stack</option><option value="handbook-only">Vertex Tech School only</option>
            </NativeSelect></div>
          <div className="grid gap-2"><Label htmlFor="payment_reference">Payment reference (UPI transaction ID or receipt number)</Label><Input id="payment_reference" name="payment_reference" required minLength={4} maxLength={64} defaultValue={row?.payment_reference} /></div>
          <p className="text-xs text-muted-foreground">Never enter card numbers or UPI PINs here. We only need the reference to match your payment.</p>
          {msg && <p role="alert" className="text-sm text-destructive">{msg}</p>}
          <Button type="submit" disabled={busy}>Submit for approval</Button>
        </form>
      )}
    </div>
  )
}

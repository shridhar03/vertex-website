'use client'
import { useCallback, useEffect, useState, type FormEvent } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { siteHref } from '@/lib/handbook/client'
import { formatDateTime } from '@/lib/assessment/format'
import { testView } from '@/lib/assessment/student'
import type { MyTest, TestId } from '@/lib/assessment/types'
import { site } from '@/content/site'
import { TestRunner } from './TestRunner'
import { useAssessSession } from './useAssessSession'

const card = 'rounded-[var(--radius-lg)] border border-border bg-card p-6 md:p-8'
const PHONE_PATTERN = '(\\+91[ ]?)?[6-9][0-9]{9}'

function normalisePhone(raw: string) {
  const d = raw.replace(/\D/g, '').replace(/^91(?=\d{10}$)/, '').replace(/^0(?=\d{10}$)/, '')
  return /^[6-9]\d{9}$/.test(d) ? `+91${d}` : null
}

export function StudentPortal() {
  const { sb, session, loading } = useAssessSession()
  const [registered, setRegistered] = useState<boolean | null>(null)
  const [tests, setTests] = useState<MyTest[] | null>(null)
  const [running, setRunning] = useState<TestId | null>(null)
  const [notice, setNotice] = useState<string | null>(null)
  const [msg, setMsg] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  const [mode, setMode] = useState<'signup' | 'signin' | 'reset'>('signup')

  const load = useCallback(async () => {
    if (!sb || !session) return
    const { data: me } = await sb.from('assess_students').select('user_id').eq('user_id', session.user.id).maybeSingle()
    setRegistered(Boolean(me))
    if (!me) return
    const { data, error } = await sb.rpc('assess_my_tests')
    if (error) setMsg(error.message)
    setTests((data ?? []) as MyTest[])
  }, [sb, session])

  useEffect(() => {
    const t = setTimeout(load, 0)
    return () => clearTimeout(t)
  }, [load])

  // Refresh every 30 s on the dashboard so a test that opens, or a result that is published, shows up without a reload.
  useEffect(() => {
    if (running || !session) return
    const t = setInterval(load, 30000)
    return () => clearInterval(t)
  }, [running, session, load])

  if (!sb) return <p className={card}>Online tests are not available right now. Please contact us on WhatsApp at {site.phone}.</p>
  if (loading) return <div className="min-h-64" aria-busy="true" />

  async function onAuth(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    if (!sb) return
    const f = new FormData(e.currentTarget)
    const email = String(f.get('email')).trim().toLowerCase()
    setBusy(true); setMsg(null)
    if (mode === 'reset') {
      const { error } = await sb.auth.resetPasswordForEmail(email, { redirectTo: siteHref('/assessment/') })
      setBusy(false)
      return setMsg(error ? error.message : 'If an account exists for this email, a reset link is on its way.')
    }
    const password = String(f.get('password'))
    if (mode === 'signin') {
      const { error } = await sb.auth.signInWithPassword({ email, password })
      setBusy(false)
      if (error) setMsg(error.message === 'Invalid login credentials' ? 'Wrong email or password.' : error.message)
      return
    }
    const phone = normalisePhone(String(f.get('phone')))
    if (!phone) { setBusy(false); return setMsg('Enter a valid 10-digit mobile number.') }
    const { data, error } = await sb.auth.signUp({
      email, password,
      options: {
        emailRedirectTo: siteHref('/assessment/'),
        data: { assess_student: 'true', full_name: String(f.get('full_name')).trim(), phone },
      },
    })
    setBusy(false)
    if (error) return setMsg(error.message)
    if (!data.session) setMsg('Account created. Check your email to confirm it, then sign in.')
  }

  async function onRegister(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    if (!sb) return
    const f = new FormData(e.currentTarget)
    const phone = normalisePhone(String(f.get('phone')))
    if (!phone) return setMsg('Enter a valid 10-digit mobile number.')
    setBusy(true); setMsg(null)
    const { error } = await sb.rpc('assess_register', { p_full_name: String(f.get('full_name')).trim(), p_phone: phone })
    setBusy(false)
    if (error) return setMsg(error.message)
    load()
  }

  if (!session) {
    return (
      <form onSubmit={onAuth} className={`${card} grid gap-5 max-w-md`} aria-labelledby="auth-h">
        <h2 id="auth-h" className="text-h3 font-heading">{mode === 'signup' ? 'Create your student account' : mode === 'signin' ? 'Student sign in' : 'Reset your password'}</h2>
        {mode === 'signup' && <>
          <div className="grid gap-2"><Label htmlFor="full_name">Full name</Label><Input id="full_name" name="full_name" required minLength={2} maxLength={80} autoComplete="name" /></div>
          <div className="grid gap-2"><Label htmlFor="phone">Mobile number</Label><Input id="phone" name="phone" required inputMode="tel" pattern={PHONE_PATTERN} title="10-digit Indian mobile number" autoComplete="tel" /></div>
        </>}
        <div className="grid gap-2"><Label htmlFor="email">Email</Label><Input id="email" name="email" type="email" required autoComplete="email" /></div>
        {mode !== 'reset' && <div className="grid gap-2"><Label htmlFor="password">Password</Label><Input id="password" name="password" type="password" required minLength={8} autoComplete={mode === 'signup' ? 'new-password' : 'current-password'} /></div>}
        {msg && <p role="status" className="text-sm text-muted-foreground">{msg}</p>}
        <Button type="submit" disabled={busy}>{mode === 'signup' ? 'Create account' : mode === 'signin' ? 'Sign in' : 'Send reset link'}</Button>
        <div className="flex flex-wrap gap-x-6">
          {mode !== 'signin' && <Button type="button" variant="link" onClick={() => { setMode('signin'); setMsg(null) }}>Already have an account? Sign in</Button>}
          {mode !== 'signup' && <Button type="button" variant="link" onClick={() => { setMode('signup'); setMsg(null) }}>New student? Create an account</Button>}
          {mode === 'signin' && <Button type="button" variant="link" onClick={() => { setMode('reset'); setMsg(null) }}>Forgot password?</Button>}
        </div>
      </form>
    )
  }

  const signOut = <Button variant="ghost" size="sm" onClick={() => { setTests(null); setRegistered(null); sb.auth.signOut() }}>Sign out</Button>

  if (registered === null) return <div className="min-h-64" aria-busy="true" />
  if (!registered) {
    return (
      <form onSubmit={onRegister} className={`${card} grid gap-5 max-w-md`} aria-labelledby="reg-h">
        <h2 id="reg-h" className="text-h3 font-heading">Complete your student profile</h2>
        <p className="text-sm text-muted-foreground">Signed in as {session.user.email}.</p>
        <div className="grid gap-2"><Label htmlFor="full_name">Full name</Label><Input id="full_name" name="full_name" required minLength={2} maxLength={80} /></div>
        <div className="grid gap-2"><Label htmlFor="phone">Mobile number</Label><Input id="phone" name="phone" required inputMode="tel" pattern={PHONE_PATTERN} /></div>
        {msg && <p role="alert" className="text-sm text-destructive">{msg}</p>}
        <div className="flex gap-3"><Button type="submit" disabled={busy}>Save</Button>{signOut}</div>
      </form>
    )
  }

  if (running) {
    return <TestRunner sb={sb} testId={running} onDone={(m) => { setRunning(null); setNotice(m || null); load() }} />
  }

  return (
    <div className="grid gap-6 max-w-3xl">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-muted-foreground">Signed in as {session.user.email}</p>
        {signOut}
      </div>
      {notice && <p role="status" className={`${card} border-brand`}>{notice}</p>}
      {msg && <p role="alert" className="text-sm text-destructive">{msg}</p>}
      {tests === null ? <div className="min-h-40" aria-busy="true" /> : !tests.length ? (
        <div className={card}><p>No tests are assigned to you yet. Your institute will assign the test and tell you when it opens.</p></div>
      ) : tests.map((t) => <TestCard key={t.test_id} t={t} onStart={() => { setNotice(null); setRunning(t.test_id) }} />)}
    </div>
  )
}

function TestCard({ t, onStart }: { t: MyTest; onStart: () => void }) {
  const v = testView(t)
  return (
    <article className={`${card} grid gap-4`} aria-labelledby={`t-${t.test_id}`}>
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2 id={`t-${t.test_id}`} className="text-h3 font-heading">{t.title}</h2>
        <p className="font-mono text-sm text-muted-foreground">{t.question_count} questions · {t.duration_minutes} minutes</p>
      </div>
      {v.kind === 'final' && v.headline && (
        <p role="status" className="rounded-[var(--radius-md)] bg-[var(--button-primary-bg)] p-5 text-xl font-heading text-[var(--button-primary-fg)]">🎉 {v.headline}</p>
      )}
      <p className="text-sm text-muted-foreground">Open {formatDateTime(t.opens_at)} to {formatDateTime(t.closes_at)} (India time)</p>
      {v.kind === 'upcoming' && <p>This test opens on {formatDateTime(v.opensAt)}. Come back then.</p>}
      {v.kind === 'missed' && <p>This test has closed and you did not attempt it.</p>}
      {(v.kind === 'open' || v.kind === 'resume') && (
        <div className="grid gap-3">
          {v.kind === 'open'
            ? <p>The timer starts as soon as you press Start and cannot be paused. Answers save automatically, and the test submits itself when time runs out.</p>
            : <p>Your test is in progress and the timer is still running. Resume now.</p>}
          <div><Button onClick={onStart}>{v.kind === 'open' ? 'Start test' : 'Resume test'}</Button></div>
        </div>
      )}
      {(v.kind === 'awaiting' || v.kind === 'final') && (
        <p className="text-lg">Your score: <strong className="font-mono">{v.score} / {v.total}</strong></p>
      )}
      {v.kind === 'awaiting' && <p className="text-sm text-muted-foreground">Results are announced after the test closes on {formatDateTime(v.closesAt)}.</p>}
    </article>
  )
}

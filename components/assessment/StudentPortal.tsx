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
import { placeholderEmail } from '@/supabase/functions/assess-create-student/handler'
import { TestRunner } from './TestRunner'
import { useAssessSession } from './useAssessSession'

const card = 'rounded-[var(--radius-lg)] border border-border bg-card p-6 md:p-8'
const PHONE_PATTERN = '(\\+91[ ]?)?[6-9][0-9]{9}'

function normalisePhone(raw: string) {
  const d = raw.replace(/\D/g, '').replace(/^91(?=\d{10}$)/, '').replace(/^0(?=\d{10}$)/, '')
  return /^[6-9]\d{9}$/.test(d) ? `+91${d}` : null
}

async function loginError(error: unknown, data: unknown): Promise<string> {
  let body = data as { error?: string; errors?: Record<string, string> } | null
  // supabase-js puts the response of a non-2xx call on error.context
  const ctx = (error as { context?: Response } | null)?.context
  if (!body && ctx && typeof ctx.json === 'function') { try { body = await ctx.json() } catch { /* not JSON */ } }
  if (body?.errors) return Object.values(body.errors).join(' ')
  if (body?.error) return body.error
  return 'Could not sign you in. Please check your connection and try again.'
}

export function StudentPortal() {
  const { sb, session, loading } = useAssessSession()
  const [registered, setRegistered] = useState<boolean | null>(null)
  const [isStaff, setIsStaff] = useState(false)
  const [tests, setTests] = useState<MyTest[] | null>(null)
  const [running, setRunning] = useState<TestId | null>(null)
  const [notice, setNotice] = useState<string | null>(null)
  const [msg, setMsg] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  const [mode, setMode] = useState<'register' | 'signin'>('register')

  const load = useCallback(async () => {
    if (!sb || !session) return
    // Staff first: a staff email that once signed up as a student should still land on the admin link.
    const [{ data: staff }, { data: me }] = await Promise.all([
      sb.rpc('is_handbook_admin'),
      sb.from('assess_students').select('user_id').eq('user_id', session.user.id).maybeSingle(),
    ])
    setIsStaff(staff === true)
    setRegistered(Boolean(me) && staff !== true)
    if (staff === true) return
    if (!me) return
    const { data, error } = await sb.rpc('assess_my_tests')
    if (error) setMsg(error.message)
    setTests((data ?? []) as MyTest[])
  }, [sb, session])

  useEffect(() => {
    const t = setTimeout(load, 0)
    return () => clearTimeout(t)
  }, [load])

  // Refresh every 15 s on the dashboard so a test that opens, or a result that is published, shows up without a reload.
  useEffect(() => {
    if (running || !session) return
    const t = setInterval(load, 15000)
    return () => clearInterval(t)
  }, [running, session, load])

  if (!sb) return <p className={card}>Online tests are not available right now. Please contact us on WhatsApp at {site.phone}.</p>
  if (loading) return <div className="min-h-64" aria-busy="true" />

  async function onCreate(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    if (!sb) return
    const f = new FormData(e.currentTarget)
    const phone = normalisePhone(String(f.get('phone')))
    if (!phone) return setMsg('Enter a valid 10-digit mobile number.')
    const password = String(f.get('password'))
    if (password !== String(f.get('password_confirm'))) return setMsg('The two passwords do not match. Please type them again.')
    setBusy(true); setMsg(null)
    const { data, error } = await sb.functions.invoke('assess-create-student', {
      body: {
        action: 'register', full_name: f.get('full_name'), college: f.get('college'), batch: f.get('batch'), roll_no: f.get('roll_no'),
        phone, password, password_confirm: f.get('password_confirm'),
      },
    })
    if (error || !data?.ok || !data.token_hash) {
      setBusy(false)
      return setMsg(await loginError(error, data))
    }
    // Signed in straight away with the one-time token from the server.
    const { error: otpError } = await sb.auth.verifyOtp({ token_hash: data.token_hash, type: 'magiclink' })
    setBusy(false)
    if (otpError) { setMode('signin'); setMsg('Account created. Please sign in with your mobile number and password.') }
  }

  async function onSignIn(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    if (!sb) return
    const f = new FormData(e.currentTarget)
    const phone = normalisePhone(String(f.get('phone')))
    if (!phone) return setMsg('Enter a valid 10-digit mobile number.')
    setBusy(true); setMsg(null)
    const { error } = await sb.auth.signInWithPassword({ email: await placeholderEmail(phone), password: String(f.get('password')) })
    setBusy(false)
    if (error) setMsg(error.message === 'Invalid login credentials' ? 'Wrong mobile number or password. If you forgot your password, ask the institute to reset it.' : error.message)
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
    const field = (id: string, label: string, props: Record<string, unknown> = {}) => (
      <div className="grid gap-2"><Label htmlFor={id}>{label}</Label><Input id={id} name={id} required {...props} /></div>
    )
    const phoneField = field('phone', 'Mobile number', { inputMode: 'tel', pattern: PHONE_PATTERN, title: '10-digit Indian mobile number', autoComplete: 'tel' })
    const switchTo = (m: 'register' | 'signin') => { setMode(m); setMsg(null) }
    if (mode === 'signin') {
      return (
        <form key="signin" onSubmit={onSignIn} className={`${card} grid gap-5 max-w-md`} aria-labelledby="auth-h">
          <h2 id="auth-h" className="text-h3 font-heading">Student sign in</h2>
          {phoneField}
          {field('password', 'Password', { type: 'password', autoComplete: 'current-password' })}
          {msg && <p role="alert" className="text-sm text-destructive">{msg}</p>}
          <Button type="submit" disabled={busy}>{busy ? 'Signing in…' : 'Sign in'}</Button>
          <div><Button type="button" variant="link" onClick={() => switchTo('register')}>New student? Create an account</Button></div>
        </form>
      )
    }
    return (
      <form key="register" onSubmit={onCreate} className={`${card} grid gap-5 max-w-md`} aria-labelledby="auth-h">
        <div className="grid gap-1">
          <h2 id="auth-h" className="text-h3 font-heading">Create your student account</h2>
          <p className="text-sm text-muted-foreground">You will sign in later with your mobile number and this password.</p>
        </div>
        {field('full_name', 'Full name', { minLength: 2, maxLength: 80, autoComplete: 'name' })}
        {field('college', 'College name', { minLength: 2, maxLength: 120, autoComplete: 'organization' })}
        <div className="grid grid-cols-2 gap-4">
          {field('batch', 'Batch', { maxLength: 40 })}
          {field('roll_no', 'Roll No', { maxLength: 20 })}
        </div>
        {phoneField}
        {field('password', 'Password', { type: 'password', minLength: 6, maxLength: 72, autoComplete: 'new-password' })}
        {field('password_confirm', 'Confirm password', { type: 'password', minLength: 6, maxLength: 72, autoComplete: 'new-password' })}
        {msg && <p role="alert" className="text-sm text-destructive">{msg}</p>}
        <Button type="submit" disabled={busy}>{busy ? 'Creating account…' : 'Create account'}</Button>
        <div><Button type="button" variant="link" onClick={() => switchTo('signin')}>Already have an account? Sign in</Button></div>
      </form>
    )
  }

  const signOut = <Button variant="ghost" size="sm" onClick={() => { setTests(null); setRegistered(null); setIsStaff(false); sb.auth.signOut() }}>Sign out</Button>

  if (registered === null) return <div className="min-h-64" aria-busy="true" />
  if (!registered && isStaff) {
    return (
      <div className={`${card} grid gap-4 max-w-md`}>
        <h2 className="text-h3 font-heading">You are signed in as staff</h2>
        <p className="text-sm text-muted-foreground">Signed in as {session.user.email}. Manage students, test times and results on the admin page.</p>
        <div className="flex gap-3"><Button asChild><a href={siteHref('/assessment/admin/')}>Open the assessment admin</a></Button>{signOut}</div>
      </div>
    )
  }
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
      {t.opens_at && <p className="text-sm text-muted-foreground">Open {formatDateTime(t.opens_at)} to {formatDateTime(t.closes_at)} (India time)</p>}
      {v.kind === 'upcoming' && (v.opensAt
        ? <p>This test opens on {formatDateTime(v.opensAt)}. Keep this page open: the Start button appears when it opens.</p>
        : <p>Waiting for the institute to start this test. Keep this page open: the Start button appears when it opens.</p>)}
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

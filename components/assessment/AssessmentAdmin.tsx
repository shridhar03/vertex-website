'use client'
import { useCallback, useEffect, useMemo, useState, type FormEvent } from 'react'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Input, NativeSelect } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { siteHref } from '@/lib/handbook/client'
import { formatDateTime, fromLocalInput, percent, toLocalInput } from '@/lib/assessment/format'
import type { AdminStudent, LeaderRow, TestConfig, TestId } from '@/lib/assessment/types'
import { cn } from '@/lib/utils'
import { useAssessSession } from './useAssessSession'

const card = 'rounded-[var(--radius-lg)] border border-border bg-card p-6 md:p-8'
const STAFF_EMAIL = 'vertextechnologie@gmail.com'

/** "College · Batch · Roll 12" for roster students; the email for anyone who signed up the old way. */
function who(r: { college: string | null; batch: string | null; roll_no: string | null; email: string }) {
  return r.roll_no ? [r.college, r.batch, `Roll ${r.roll_no}`].filter(Boolean).join(' · ') : r.email
}
const tabs = ['leaderboard', 'students', 'tests', 'questions'] as const
type Tab = (typeof tabs)[number]
const tabLabel: Record<Tab, string> = { leaderboard: 'Leaderboard', students: 'Students', tests: 'Test schedule', questions: 'Question bank' }

/** Staff page for the online assessment. Every call is checked again in the database (is_handbook_admin). */
export function AssessmentAdmin() {
  const { sb, session, loading } = useAssessSession()
  const [isAdmin, setIsAdmin] = useState<boolean | null>(null)
  const [tab, setTab] = useState<Tab>('leaderboard')
  const [linkError, setLinkError] = useState<string | null>(null)

  // Private admin link: /assessment/admin/#key=<staff password>. Signs straight in, then removes the key from the
  // address bar. The part after # is never sent to any server, so it does not appear in hosting logs.
  useEffect(() => {
    if (!sb || loading) return
    const key = new URLSearchParams(window.location.hash.slice(1)).get('key')
    if (!key) return
    window.history.replaceState(null, '', window.location.pathname + window.location.search)
    if (session?.user.email === STAFF_EMAIL) return
    sb.auth.signInWithPassword({ email: STAFF_EMAIL, password: key }).then(({ error }) => {
      if (error) setLinkError('This admin link is no longer valid. Sign in below, or ask for the current admin link.')
    })
  }, [sb, loading, session])

  useEffect(() => {
    if (!sb || !session) return
    sb.rpc('is_handbook_admin').then(({ data }) => setIsAdmin(Boolean(data)))
  }, [sb, session])

  if (!sb) return <p>Supabase is not configured for this build.</p>
  if (loading) return <div className="min-h-64" aria-busy="true" />
  if (!session) return <>{linkError && <p role="alert" className="mb-4 text-destructive">{linkError}</p>}<StaffSignIn /></>
  if (isAdmin === null) return <div className="min-h-64" aria-busy="true" />
  if (!isAdmin) return (
    <div className="grid gap-3"><p>This account is not a staff account.</p>
      <div><Button variant="ghost" size="sm" onClick={() => { setIsAdmin(null); sb.auth.signOut() }}>Sign out</Button></div></div>
  )

  return (
    <div className="grid gap-6">
      <div className="flex flex-wrap items-center justify-between gap-3 text-sm text-muted-foreground">
        <span>Signed in as {session.user.email}</span>
        <Button variant="ghost" size="sm" onClick={() => { setIsAdmin(null); sb.auth.signOut() }}>Sign out</Button>
      </div>
      <div role="tablist" aria-label="Assessment admin" className="flex flex-wrap gap-2">
        {tabs.map((t) => (
          <Button key={t} role="tab" aria-selected={tab === t} size="sm" variant={tab === t ? 'primary' : 'ghost'} onClick={() => setTab(t)}>{tabLabel[t]}</Button>
        ))}
      </div>
      {tab === 'leaderboard' && <Leaderboard />}
      {tab === 'students' && <Students />}
      {tab === 'tests' && <Schedule />}
      {tab === 'questions' && <QuestionBank />}
    </div>
  )
}

/** Staff sign-in. The browser remembers the session, so after the first sign-in the admin link opens directly. */
function StaffSignIn() {
  const { sb } = useAssessSession()
  const [mode, setMode] = useState<'signin' | 'reset'>('signin')
  const [msg, setMsg] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    if (!sb) return
    const f = new FormData(e.currentTarget)
    const email = String(f.get('email')).trim().toLowerCase()
    setBusy(true); setMsg(null)
    if (mode === 'reset') {
      const { error } = await sb.auth.resetPasswordForEmail(email, { redirectTo: siteHref('/assessment/admin/') })
      setBusy(false)
      return setMsg(error ? error.message : 'If this is a staff email, a reset link is on its way.')
    }
    const { error } = await sb.auth.signInWithPassword({ email, password: String(f.get('password')) })
    setBusy(false)
    if (error) setMsg(error.message === 'Invalid login credentials' ? 'Wrong email or password.' : error.message)
  }
  return (
    <form onSubmit={submit} className={`${card} grid gap-5 max-w-md`} aria-labelledby="staff-h">
      <h2 id="staff-h" className="text-h3 font-heading">{mode === 'signin' ? 'Staff sign in' : 'Reset staff password'}</h2>
      <div className="grid gap-2"><Label htmlFor="s-email">Email</Label><Input id="s-email" name="email" type="email" required defaultValue={STAFF_EMAIL} autoComplete="username" /></div>
      {mode === 'signin' && <div className="grid gap-2"><Label htmlFor="s-pass">Password</Label><Input id="s-pass" name="password" type="password" required autoComplete="current-password" autoFocus /></div>}
      {msg && <p role="status" className="text-sm text-muted-foreground">{msg}</p>}
      <Button type="submit" disabled={busy}>{mode === 'signin' ? 'Sign in' : 'Send reset link'}</Button>
      <div><Button type="button" variant="link" onClick={() => { setMode(mode === 'signin' ? 'reset' : 'signin'); setMsg(null) }}>{mode === 'signin' ? 'Forgot password?' : 'Back to sign in'}</Button></div>
      <p className="text-xs text-muted-foreground">Students do not sign in here. They use the <Link className="underline" href="/assessment">student test page</Link>.</p>
    </form>
  )
}

function useTests() {
  const { sb } = useAssessSession()
  const [tests, setTests] = useState<TestConfig[]>([])
  const reload = useCallback(async () => {
    if (!sb) return
    const { data } = await sb.from('assess_tests').select('*').order('id')
    setTests((data ?? []) as TestConfig[])
  }, [sb])
  useEffect(() => { const t = setTimeout(reload, 0); return () => clearTimeout(t) }, [reload])
  return { tests, reload }
}

// ------------------------------------------------------------------ leaderboard

function Leaderboard() {
  const { sb } = useAssessSession()
  const { tests } = useTests()
  const [test, setTest] = useState<TestId>('aptitude')
  const [rows, setRows] = useState<LeaderRow[] | null>(null)
  const [updated, setUpdated] = useState<Date | null>(null)
  const [err, setErr] = useState<string | null>(null)
  const cfg = tests.find((t) => t.id === test)

  const load = useCallback(async () => {
    if (!sb) return
    const { data, error } = await sb.rpc('assess_leaderboard_v2', { p_test: test })
    setErr(error?.message ?? null)
    setRows((data ?? []) as LeaderRow[])
    setUpdated(new Date())
  }, [sb, test])

  // Live: scores appear as soon as students submit.
  useEffect(() => {
    const first = setTimeout(load, 0)
    const t = setInterval(load, 15000)
    return () => { clearTimeout(first); clearInterval(t) }
  }, [load])

  const final = rows?.[0]?.results_final ?? false
  const cut = cfg?.advance_top ?? (test === 'aptitude' ? 25 : 15)
  const cutLabel = test === 'aptitude' ? `Top ${cut} get the Technical Aptitude Test` : `Top ${cut} are selected for the interview round`

  function downloadCsv() {
    if (!rows) return
    const esc = (v: unknown) => `"${String(v ?? '').replace(/"/g, '""')}"`
    const lines = [['Rank', 'Name', 'College', 'Batch', 'Roll No', 'Phone', 'Email', 'Score', 'Out of', 'Submitted', 'Auto-submitted', test === 'aptitude' ? 'Qualified for Test 2' : 'Selected for interview']]
      .concat(rows.map((r) => [String(r.rank), r.full_name, r.college ?? '', r.batch ?? '', r.roll_no ?? '', r.phone, r.roll_no ? '' : r.email, String(r.score), String(r.total), formatDateTime(r.submitted_at), r.auto_submitted ? 'yes' : 'no', r.advances ? 'yes' : 'no']))
    const blob = new Blob([lines.map((l) => l.map(esc).join(',')).join('\n')], { type: 'text/csv' })
    const a = document.createElement('a')
    a.href = URL.createObjectURL(blob)
    a.download = `vertex-${test}-leaderboard.csv`
    a.click()
    URL.revokeObjectURL(a.href)
  }

  return (
    <section className="grid gap-4" aria-label="Leaderboard">
      <div className="flex flex-wrap items-center gap-3">
        <Button size="sm" variant={test === 'aptitude' ? 'primary' : 'ghost'} onClick={() => setTest('aptitude')}>Test 1: Company Aptitude</Button>
        <Button size="sm" variant={test === 'technical' ? 'primary' : 'ghost'} onClick={() => setTest('technical')}>Test 2: Technical Aptitude</Button>
        <Button size="sm" variant="ghost" onClick={load}>Refresh</Button>
        <Button size="sm" variant="ghost" onClick={downloadCsv} disabled={!rows?.length}>Download CSV</Button>
      </div>
      <p className="text-sm text-muted-foreground">
        {cutLabel}. Ties go to the earlier submission. {final ? 'Results are final: the test has closed.' : `Live: updates every 15 seconds. Results become final when the test closes (${formatDateTime(cfg?.closes_at ?? null)}).`}
        {updated && ` Last updated ${updated.toLocaleTimeString('en-IN')}.`}
      </p>
      {test === 'technical' && cfg?.qualifiers_assigned_at && <p className="text-sm text-muted-foreground">Test 2 was assigned to the Test 1 top {tests.find((t) => t.id === 'aptitude')?.advance_top} on {formatDateTime(cfg.qualifiers_assigned_at)}.</p>}
      {err && <p role="alert" className="text-destructive">{err}</p>}
      {rows === null ? <div className="min-h-40" aria-busy="true" /> : !rows.length ? <p className={card}>No submissions yet.</p> : (
        <div className="overflow-x-auto rounded-[var(--radius-lg)] border border-border">
          <table className="w-full text-sm">
            <thead className="bg-muted text-left"><tr>{['Rank', 'Student', 'Phone', 'Score', '', 'Submitted', ''].map((h, i) => <th key={i} className="p-3">{h}</th>)}</tr></thead>
            <tbody>{rows.map((r) => (
              <tr key={r.user_id} className={cn('border-t border-border', r.rank === cut && 'border-b-2 border-b-brand')}>
                <td className="p-3 font-mono">{r.rank}</td>
                <td className="p-3">{r.full_name}<span className="block text-xs text-muted-foreground">{who(r)}</span></td>
                <td className="p-3">{r.phone}</td>
                <td className="p-3 font-mono">{r.score} / {r.total}</td>
                <td className="p-3 text-muted-foreground">{percent(r.score, r.total)}</td>
                <td className="p-3 whitespace-nowrap">{formatDateTime(r.submitted_at)}{r.auto_submitted && <span className="block text-xs text-muted-foreground">auto (time up)</span>}</td>
                <td className="p-3 whitespace-nowrap">{r.advances && <span className="rounded-full bg-muted px-3 py-1 text-xs font-medium">{test === 'aptitude' ? (final ? 'Qualified' : 'In top ' + cut) : (final ? 'Selected' : 'In top ' + cut)}</span>}</td>
              </tr>))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  )
}

// ------------------------------------------------------------------ students

function Students() {
  const { sb } = useAssessSession()
  const [rows, setRows] = useState<AdminStudent[] | null>(null)
  const [picked, setPicked] = useState<Set<string>>(new Set())
  const [q, setQ] = useState('')
  const [msg, setMsg] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)

  const load = useCallback(async () => {
    if (!sb) return
    const { data, error } = await sb.rpc('assess_admin_students_v2')
    if (error) setMsg(error.message)
    setRows((data ?? []) as AdminStudent[])
  }, [sb])
  useEffect(() => { const t = setTimeout(load, 0); return () => clearTimeout(t) }, [load])

  const shown = useMemo(() => {
    const s = q.trim().toLowerCase()
    return (rows ?? []).filter((r) => !s || `${r.full_name} ${who(r)} ${r.phone}`.toLowerCase().includes(s))
  }, [rows, q])

  async function assign(assign: boolean, ids: string[]) {
    if (!sb || !ids.length) return
    setBusy(true)
    const { data, error } = await sb.rpc('assess_assign', { p_test: 'aptitude', p_users: ids, p_assign: assign })
    setBusy(false)
    setMsg(error ? error.message : assign ? `Test 1 assigned to ${data} more student(s).` : `Test 1 removed from ${data} student(s). Students who already started keep their attempt.`)
    setPicked(new Set())
    load()
  }

  async function create(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    if (!sb) return
    const form = e.currentTarget
    const f = new FormData(form)
    setBusy(true); setMsg(null)
    const { data, error } = await sb.functions.invoke('assess-create-student', {
      body: {
        full_name: f.get('full_name'), college: f.get('college'), batch: f.get('batch'), roll_no: f.get('roll_no'), phone: f.get('phone'), password: f.get('password'),
        assign_aptitude: f.get('assign_aptitude') === 'on',
      },
    })
    setBusy(false)
    if (error) {
      let detail = error.message
      try {
        const body = await (error as { context?: Response }).context?.json()
        detail = body?.error ?? (body?.errors ? Object.values(body.errors).join(' ') : detail)
      } catch { /* keep generic message */ }
      return setMsg(detail)
    }
    if (data?.ok) {
      setMsg(`Added ${f.get('full_name')}. They sign in on the student test page with their mobile number and the password you set.`)
      form.reset()
      load()
    }
  }

  async function resetPassword(r: AdminStudent) {
    if (!sb) return
    const pw = window.prompt(`New password for ${r.full_name} (at least 6 characters):`)
    if (pw == null) return
    if (pw.length < 6 || pw.length > 72) return setMsg('Password must be 6 to 72 characters.')
    setBusy(true)
    const { error } = await sb.functions.invoke('assess-create-student', { body: { action: 'reset_password', user_id: r.user_id, password: pw } })
    setBusy(false)
    setMsg(error ? 'Could not reset the password.' : `Password reset for ${r.full_name}. They sign in with mobile ${r.phone} and the new password.`)
  }

  const allShownPicked = shown.length > 0 && shown.every((r) => picked.has(r.user_id))

  return (
    <section className="grid gap-6" aria-label="Students">
      <form onSubmit={create} className={`${card} grid gap-4`} aria-labelledby="new-h">
        <h2 id="new-h" className="text-h3 font-heading">Add a student in advance</h2>
        <p className="text-sm text-muted-foreground">Optional: students can also create their own account on the test page.</p>
        <div className="grid gap-4 md:grid-cols-2">
          <div className="grid gap-2"><Label htmlFor="n-name">Full name</Label><Input id="n-name" name="full_name" required minLength={2} maxLength={80} /></div>
          <div className="grid gap-2"><Label htmlFor="n-phone">Mobile number</Label><Input id="n-phone" name="phone" required inputMode="tel" /></div>
          <div className="grid gap-2"><Label htmlFor="n-college">College name</Label><Input id="n-college" name="college" required minLength={2} maxLength={120} /></div>
          <div className="grid gap-2"><Label htmlFor="n-batch">Batch</Label><Input id="n-batch" name="batch" required maxLength={40} /></div>
          <div className="grid gap-2"><Label htmlFor="n-roll">Roll No</Label><Input id="n-roll" name="roll_no" required maxLength={20} /></div>
          <div className="grid gap-2"><Label htmlFor="n-pass">Password for the student</Label><Input id="n-pass" name="password" type="text" required minLength={6} maxLength={72} autoComplete="off" /></div>
        </div>
        <label className="flex items-center gap-2 text-sm"><input type="checkbox" name="assign_aptitude" defaultChecked className="accent-[var(--color-brand)]" /> Assign Test 1 (Company Aptitude) now</label>
        <div><Button type="submit" disabled={busy}>Add student</Button></div>
      </form>

      <div className="grid gap-3">
        <div className="flex flex-wrap items-center gap-3">
          <Input className="max-w-xs" placeholder="Search name, college, batch, roll or phone" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Search students" />
          <Button size="sm" disabled={busy || !picked.size} onClick={() => assign(true, [...picked])}>Assign Test 1 to selected ({picked.size})</Button>
          <Button size="sm" variant="ghost" disabled={busy || !picked.size} onClick={() => assign(false, [...picked])}>Remove Test 1</Button>
          <Button size="sm" variant="ghost" disabled={busy || !rows?.some((r) => !r.aptitude_assigned)} onClick={() => assign(true, (rows ?? []).filter((r) => !r.aptitude_assigned).map((r) => r.user_id))}>Assign Test 1 to everyone not yet assigned</Button>
        </div>
        {msg && <p role="status" className="text-sm text-muted-foreground">{msg}</p>}
        <p className="text-sm text-muted-foreground">{rows?.length ?? 0} students · {rows?.filter((r) => r.aptitude_assigned).length ?? 0} assigned Test 1 · {rows?.filter((r) => r.technical_assigned).length ?? 0} have Test 2</p>
        {rows === null ? <div className="min-h-40" aria-busy="true" /> : (
          <div className="overflow-x-auto rounded-[var(--radius-lg)] border border-border">
            <table className="w-full text-sm">
              <thead className="bg-muted text-left"><tr>
                <th className="p-3"><input type="checkbox" aria-label="Select all shown" checked={allShownPicked} onChange={() => setPicked(allShownPicked ? new Set() : new Set(shown.map((r) => r.user_id)))} /></th>
                {['Student', 'Phone', 'Joined', 'Test 1', 'Test 2', ''].map((h) => <th key={h} className="p-3">{h}</th>)}
              </tr></thead>
              <tbody>{shown.map((r) => (
                <tr key={r.user_id} className="border-t border-border">
                  <td className="p-3"><input type="checkbox" aria-label={`Select ${r.full_name}`} checked={picked.has(r.user_id)} onChange={() => setPicked((p) => { const n = new Set(p); if (n.has(r.user_id)) n.delete(r.user_id); else n.add(r.user_id); return n })} /></td>
                  <td className="p-3">{r.full_name}<span className="block text-xs text-muted-foreground">{who(r)}{r.admin_created ? ' · added by staff' : ''}</span></td>
                  <td className="p-3">{r.phone}</td>
                  <td className="p-3 whitespace-nowrap">{formatDateTime(r.created_at)}</td>
                  <td className="p-3">{r.aptitude_score != null ? <span className="font-mono">{r.aptitude_score}</span> : r.aptitude_assigned ? 'Assigned' : '—'}</td>
                  <td className="p-3">{r.technical_score != null ? <span className="font-mono">{r.technical_score}</span> : r.technical_assigned ? 'Qualified' : '—'}</td>
                  <td className="p-3">{r.roll_no && <Button size="sm" variant="ghost" disabled={busy} onClick={() => resetPassword(r)}>Reset password</Button>}</td>
                </tr>))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </section>
  )
}

// ------------------------------------------------------------------ schedule

function Schedule() {
  const { tests, reload } = useTests()
  return (
    <section className="grid gap-6 lg:grid-cols-2" aria-label="Test schedule">
      {tests.map((t) => <ScheduleForm key={t.id + t.opens_at + t.closes_at + t.duration_minutes} t={t} onSaved={reload} />)}
      <p className="text-sm text-muted-foreground lg:col-span-2">
        Times are in your computer&apos;s time zone. When Test 1 closes, its top scorers get Test 2 automatically. When Test 2 closes, its top scorers see
        &ldquo;You are selected for the next round&rdquo;. To publish results early, set the close time to now. Each student&apos;s timer ends at the close time at the latest.
      </p>
    </section>
  )
}

function ScheduleForm({ t, onSaved }: { t: TestConfig; onSaved: () => void }) {
  const { sb } = useAssessSession()
  const [msg, setMsg] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)

  async function save(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    if (!sb) return
    const f = new FormData(e.currentTarget)
    const n = (k: string) => Number(f.get(k))
    setBusy(true); setMsg(null)
    const { error } = await sb.rpc('assess_update_test', {
      p_test: t.id, p_opens_at: fromLocalInput(String(f.get('opens_at'))), p_closes_at: fromLocalInput(String(f.get('closes_at'))),
      p_duration: n('duration'), p_easy: n('easy'), p_moderate: n('moderate'), p_difficult: n('difficult'), p_advance_top: n('advance_top'),
    })
    setBusy(false)
    setMsg(error ? error.message : 'Saved.')
    if (!error) onSaved()
  }

  async function closeNow() {
    if (!sb) return
    setBusy(true)
    const { error } = await sb.rpc('assess_update_test', {
      p_test: t.id, p_opens_at: t.opens_at, p_closes_at: new Date().toISOString(), p_duration: t.duration_minutes,
      p_easy: t.easy_count, p_moderate: t.moderate_count, p_difficult: t.difficult_count, p_advance_top: t.advance_top,
    })
    setBusy(false)
    setMsg(error ? error.message : 'Closed. Results become final within 30 seconds.')
    if (!error) onSaved()
  }

  const id = (k: string) => `${t.id}-${k}`
  const open = t.opens_at && t.closes_at && new Date(t.opens_at) <= new Date() && new Date() < new Date(t.closes_at)
  return (
    <form onSubmit={save} className={`${card} grid gap-4`} aria-labelledby={id('h')}>
      <div>
        <p className="eyebrow">{t.id === 'aptitude' ? 'Test 1' : 'Test 2'}{open ? ' · open now' : ''}</p>
        <h2 id={id('h')} className="text-h3 font-heading mt-1">{t.title}</h2>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="grid gap-2"><Label htmlFor={id('o')}>Opens</Label><Input id={id('o')} name="opens_at" type="datetime-local" defaultValue={toLocalInput(t.opens_at)} required /></div>
        <div className="grid gap-2"><Label htmlFor={id('c')}>Closes</Label><Input id={id('c')} name="closes_at" type="datetime-local" defaultValue={toLocalInput(t.closes_at)} required /></div>
        <div className="grid gap-2"><Label htmlFor={id('d')}>Time limit (minutes)</Label><Input id={id('d')} name="duration" type="number" min={1} max={240} defaultValue={t.duration_minutes} required /></div>
        <div className="grid gap-2"><Label htmlFor={id('a')}>{t.id === 'aptitude' ? 'Top N get Test 2' : 'Top N selected for interview'}</Label><Input id={id('a')} name="advance_top" type="number" min={1} defaultValue={t.advance_top} required /></div>
      </div>
      <fieldset className="grid gap-2">
        <legend className="text-sm font-medium mb-2">Question mix ({t.question_count} questions now)</legend>
        <div className="grid grid-cols-3 gap-3">
          <div className="grid gap-1"><Label htmlFor={id('e')}>Easy</Label><Input id={id('e')} name="easy" type="number" min={0} defaultValue={t.easy_count} required /></div>
          <div className="grid gap-1"><Label htmlFor={id('m')}>Moderate</Label><Input id={id('m')} name="moderate" type="number" min={0} defaultValue={t.moderate_count} required /></div>
          <div className="grid gap-1"><Label htmlFor={id('x')}>Difficult</Label><Input id={id('x')} name="difficult" type="number" min={0} defaultValue={t.difficult_count} required /></div>
        </div>
      </fieldset>
      {t.id === 'technical' && <p className="text-sm text-muted-foreground">{t.qualifiers_assigned_at ? `Assigned to Test 1 qualifiers on ${formatDateTime(t.qualifiers_assigned_at)}.` : 'Assigned automatically to the Test 1 top scorers when Test 1 closes.'}</p>}
      {msg && <p role="status" className="text-sm text-muted-foreground">{msg}</p>}
      <div className="flex flex-wrap gap-3">
        <Button type="submit" disabled={busy}>Save</Button>
        {open && <Button type="button" variant="ghost" disabled={busy} onClick={closeNow}>Close now and publish results</Button>}
      </div>
    </form>
  )
}

// ------------------------------------------------------------------ question bank

function QuestionBank() {
  const { sb } = useAssessSession()
  const [bank, setBank] = useState<{ test_id: TestId; difficulty: string; n: number }[]>([])
  const [msg, setMsg] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)

  const load = useCallback(async () => {
    if (!sb) return
    const { data } = await sb.rpc('assess_bank')
    setBank((data ?? []) as typeof bank)
  }, [sb])
  useEffect(() => { const t = setTimeout(load, 0); return () => clearTimeout(t) }, [load])

  async function add(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    if (!sb) return
    const form = e.currentTarget
    const f = new FormData(form)
    const options = [0, 1, 2, 3].map((i) => String(f.get(`opt${i}`) ?? '').trim()).filter(Boolean)
    setBusy(true); setMsg(null)
    const { error } = await sb.rpc('assess_add_question', {
      p_test: f.get('test'), p_difficulty: f.get('difficulty'), p_prompt: f.get('prompt'), p_options: options, p_correct: Number(f.get('correct')),
    })
    setBusy(false)
    setMsg(error ? error.message : 'Question added.')
    if (!error) { form.reset(); load() }
  }

  const count = (t: TestId, d: string) => bank.find((b) => b.test_id === t && b.difficulty === d)?.n ?? 0
  return (
    <section className="grid gap-6" aria-label="Question bank">
      <div className="overflow-x-auto rounded-[var(--radius-lg)] border border-border max-w-xl">
        <table className="w-full text-sm">
          <thead className="bg-muted text-left"><tr>{['Test', 'Easy', 'Moderate', 'Difficult'].map((h) => <th key={h} className="p-3">{h}</th>)}</tr></thead>
          <tbody>{(['aptitude', 'technical'] as const).map((t) => (
            <tr key={t} className="border-t border-border"><td className="p-3">{t === 'aptitude' ? 'Company Aptitude' : 'Technical Aptitude'}</td>
              {['easy', 'moderate', 'difficult'].map((d) => <td key={d} className="p-3 font-mono">{count(t, d)}</td>)}</tr>))}
          </tbody>
        </table>
      </div>
      <p className="text-sm text-muted-foreground max-w-2xl">Each student gets a random paper drawn from these banks in the mix set on the schedule, in a random order. A bigger bank means papers overlap less between students. Questions and answers are never sent to students&apos; browsers except the questions of their own paper, without the answers.</p>
      <form onSubmit={add} className={`${card} grid gap-4 max-w-2xl`} aria-labelledby="addq-h">
        <h2 id="addq-h" className="text-h3 font-heading">Add a question</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="grid gap-2"><Label htmlFor="q-test">Test</Label><NativeSelect id="q-test" name="test"><option value="aptitude">Company Aptitude</option><option value="technical">Technical Aptitude</option></NativeSelect></div>
          <div className="grid gap-2"><Label htmlFor="q-diff">Difficulty</Label><NativeSelect id="q-diff" name="difficulty"><option value="easy">Easy</option><option value="moderate">Moderate</option><option value="difficult">Difficult</option></NativeSelect></div>
        </div>
        <div className="grid gap-2"><Label htmlFor="q-prompt">Question</Label><textarea id="q-prompt" name="prompt" required rows={3} className="rounded-[var(--radius-md)] border border-border bg-transparent p-3" /></div>
        <div className="grid gap-3 sm:grid-cols-2">
          {[0, 1, 2, 3].map((i) => <div key={i} className="grid gap-1"><Label htmlFor={`q-o${i}`}>Option {String.fromCharCode(65 + i)}</Label><Input id={`q-o${i}`} name={`opt${i}`} required={i < 2} /></div>)}
        </div>
        <div className="grid gap-2 max-w-48"><Label htmlFor="q-correct">Correct option</Label><NativeSelect id="q-correct" name="correct">{[0, 1, 2, 3].map((i) => <option key={i} value={i}>{String.fromCharCode(65 + i)}</option>)}</NativeSelect></div>
        {msg && <p role="status" className="text-sm text-muted-foreground">{msg}</p>}
        <div><Button type="submit" disabled={busy}>Add question</Button></div>
      </form>
    </section>
  )
}

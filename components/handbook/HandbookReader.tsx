'use client'
import Link from 'next/link'
import { useEffect, useMemo, useState } from 'react'
import { marked } from 'marked'
import { Button } from '@/components/ui/button'
import { accessState, formatDate, HANDBOOK_FREE, type Subject } from '@/lib/handbook/access'
import { useHandbookSession } from './useHandbookSession'
import { cn } from '@/lib/utils'

type Tab = 'notes' | 'facts' | 'interview' | 'quiz' | 'practice'
const TABS: { id: Tab; label: string }[] = [
  { id: 'notes', label: 'Notes' }, { id: 'facts', label: 'Key facts' }, { id: 'interview', label: 'Interview Q&A' },
  { id: 'quiz', label: 'Topic test' }, { id: 'practice', label: 'Practice' },
]

function Md({ src }: { src: string }) {
  const html = useMemo(() => marked.parse(src, { async: false }) as string, [src])
  return <div className="hb-prose" dangerouslySetInnerHTML={{ __html: html }} />
}

export function HandbookReader() {
  const { sb, session, row, loading } = useHandbookSession()
  const [subjects, setSubjects] = useState<Subject[] | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [active, setActive] = useState<string | null>(null)
  const [tab, setTab] = useState<Tab>('notes')
  const [topic, setTopic] = useState(0)
  const state = accessState(row)

  useEffect(() => {
    const show = (list: Subject[]) => {
      setSubjects(list)
      const wanted = new URLSearchParams(window.location.search).get('s')
      setActive(list.find((s) => s.id === wanted)?.id ?? list[0]?.id ?? null)
    }
    if (HANDBOOK_FREE) {
      fetch(`${process.env.NEXT_PUBLIC_BASE_PATH ?? ''}/handbook-data/subjects.json`)
        .then((r) => (r.ok ? r.json() : Promise.reject(new Error(`HTTP ${r.status}`))))
        .then(show, (e: Error) => setError(e.message))
      return
    }
    if (!sb || !session || state.kind !== 'active') return
    sb.from('handbook_subjects').select('*').order('sort').then(({ data, error }) => {
      if (error) return setError(error.message)
      show((data ?? []) as Subject[])
    })
  }, [sb, session, state.kind])

  if (!HANDBOOK_FREE && loading) return <div className="min-h-64" aria-busy="true" />
  if (!HANDBOOK_FREE && (!session || state.kind !== 'active')) {
    return (
      <div className="rounded-[var(--radius-lg)] border border-border bg-card p-8 max-w-xl grid gap-4">
        <p className="eyebrow">Members only</p>
        <h2 className="text-h3 font-heading">{state.kind === 'expired' ? `Your access ended on ${formatDate(state.row.expires_at)}` : 'The Vertex Tech School is for enrolled students'}</h2>
        <p className="text-muted-foreground">Create an account and submit your payment. Once it is approved you get full Vertex Tech School access for one year.</p>
        <div><Button asChild><Link href="/handbook/account">{session ? 'Check my status' : 'Create account or sign in'}</Link></Button></div>
      </div>
    )
  }
  if (error) return <p role="alert">Could not load Vertex Tech School: {error}</p>
  if (!subjects) return <div className="min-h-64" aria-busy="true" />
  if (!subjects.length) return <p>Content is being added. Please check back soon.</p>

  const subject = subjects.find((s) => s.id === active) ?? subjects[0]
  const d = subject.data
  const pick = (id: string) => { setActive(id); setTopic(0); setTab('notes'); history.replaceState(null, '', `?s=${id}`) }

  return (
    <div className="grid gap-8 lg:grid-cols-[16rem_1fr]">
      <nav aria-label="Subjects" className="lg:sticky lg:top-24 lg:self-start">
        <ul className="flex gap-2 overflow-x-auto pb-2 lg:grid lg:overflow-visible">
          {subjects.map((s) => (
            <li key={s.id}>
              <button onClick={() => pick(s.id)} aria-current={s.id === subject.id ? 'page' : undefined}
                className="flex min-h-11 w-full items-center gap-2 whitespace-nowrap rounded-[var(--radius-md)] px-3 text-left text-sm hover:bg-muted aria-[current=page]:bg-muted aria-[current=page]:text-brand">
                <span aria-hidden>{s.icon}</span>{s.name}
              </button>
            </li>
          ))}
        </ul>
      </nav>
      <article className="min-w-0">
        <p className="eyebrow">{subject.category}</p>
        <h2 className="text-h2 font-display uppercase">{subject.name}</h2>
        {subject.description && <p className="mt-2 text-muted-foreground max-w-prose">{subject.description}</p>}
        <div role="tablist" aria-label="Sections" className="mt-6 flex flex-wrap gap-2 border-b border-border pb-3">
          {TABS.filter((t) => t.id !== 'practice' || d.practice?.problems?.length).map((t) => (
            <button key={t.id} role="tab" aria-selected={tab === t.id} onClick={() => setTab(t.id)}
              className={cn('min-h-10 rounded-full px-4 text-sm border border-border', tab === t.id && 'bg-[var(--button-primary-bg)] text-[var(--button-primary-fg)] border-transparent')}>
              {t.label}
            </button>
          ))}
        </div>
        <div role="tabpanel" className="mt-6">
          {tab === 'notes' && d.topics?.length ? (
            <div className="grid gap-6">
              <label className="text-sm text-muted-foreground">Topic{' '}
                <select value={topic} onChange={(e) => setTopic(Number(e.target.value))} className="ml-2 rounded-md border border-border bg-card p-2 text-foreground">
                  {d.topics.map((t, i) => <option key={i} value={i}>{i + 1}. {t.title}</option>)}
                </select>
              </label>
              <h3 className="text-h3 font-heading">{d.topics[topic].title}</h3>
              <Md src={d.topics[topic].content} />
              <div className="flex justify-between gap-3">
                <Button variant="ghost" size="sm" disabled={topic === 0} onClick={() => setTopic(topic - 1)}>Previous</Button>
                <Button variant="ghost" size="sm" disabled={topic >= d.topics.length - 1} onClick={() => setTopic(topic + 1)}>Next</Button>
              </div>
            </div>
          ) : null}
          {tab === 'facts' && <ol className="grid gap-3 list-decimal pl-6">{d.facts?.map((f, i) => <li key={i}><Md src={f} /></li>)}</ol>}
          {tab === 'interview' && (
            <div className="grid gap-3">{d.interview?.map((q, i) => (
              <details key={i} className="rounded-[var(--radius-md)] border border-border bg-card p-4">
                <summary className="cursor-pointer font-medium">{q.q} {q.level && <span className="eyebrow ml-2">{q.level}</span>}</summary>
                <div className="mt-3"><Md src={q.a} /></div>
              </details>))}</div>
          )}
          {tab === 'quiz' && <Quiz key={subject.id} items={d.quiz ?? []} />}
          {tab === 'practice' && (
            <div className="grid gap-3">{d.practice?.problems.map((p, i) => (
              <details key={i} className="rounded-[var(--radius-md)] border border-border bg-card p-4">
                <summary className="cursor-pointer font-medium">{p.title} {p.difficulty && <span className="eyebrow ml-2">{p.difficulty}</span>}</summary>
                <div className="mt-3 grid gap-3"><Md src={p.prompt} />
                  {p.solution && <details><summary className="cursor-pointer text-sm text-brand">Show solution</summary><pre className="mt-2 overflow-x-auto rounded-md bg-muted p-4 text-sm"><code>{p.solution}</code></pre></details>}
                </div>
              </details>))}</div>
          )}
        </div>
      </article>
    </div>
  )
}

function Quiz({ items }: { items: NonNullable<Subject['data']['quiz']> }) {
  const [picked, setPicked] = useState<Record<number, number>>({})
  const done = Object.keys(picked).length
  const score = items.reduce((n, q, i) => n + (picked[i] === q.answer ? 1 : 0), 0)
  if (!items.length) return <p>No test for this subject yet.</p>
  return (
    <div className="grid gap-5">
      <p className="eyebrow" role="status">Score {score} / {done} answered of {items.length}</p>
      {items.map((q, i) => (
        <fieldset key={i} className="rounded-[var(--radius-md)] border border-border bg-card p-4 grid gap-2">
          <legend className="px-1 font-medium">{i + 1}. {q.q}</legend>
          {q.options.map((o, j) => {
            const shown = picked[i] !== undefined
            return (
              <button key={j} disabled={shown} onClick={() => setPicked({ ...picked, [i]: j })}
                className={cn('min-h-11 rounded-md border border-border px-3 text-left',
                  shown && j === q.answer && 'border-[var(--color-success,green)] font-semibold',
                  shown && picked[i] === j && j !== q.answer && 'border-destructive line-through')}>
                {o}
              </button>
            )
          })}
          {picked[i] !== undefined && q.explain && <p className="text-sm text-muted-foreground">{q.explain}</p>}
        </fieldset>
      ))}
    </div>
  )
}

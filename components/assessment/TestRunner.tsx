'use client'
import { useCallback, useEffect, useRef, useState } from 'react'
import type { SupabaseClient } from '@supabase/supabase-js'
import { Button } from '@/components/ui/button'
import { formatCountdown } from '@/lib/assessment/format'
import type { Paper, TestId } from '@/lib/assessment/types'
import { cn } from '@/lib/utils'

const card = 'rounded-[var(--radius-lg)] border border-border bg-card p-6 md:p-8'

/**
 * Runs one timed attempt. The server owns the clock: the deadline comes from assess_start and the
 * offset between server and browser time is applied, so changing the computer's clock does not help.
 * Every answer is saved as it is chosen; at zero the attempt is submitted automatically.
 */
export function TestRunner({ sb, testId, onDone }: { sb: SupabaseClient; testId: TestId; onDone: (msg: string) => void }) {
  const [paper, setPaper] = useState<Paper | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [answers, setAnswers] = useState<Record<string, number>>({})
  const [index, setIndex] = useState(0)
  const [left, setLeft] = useState<number | null>(null)
  const [confirming, setConfirming] = useState(false)
  const [saving, setSaving] = useState(0)
  const [saveFailed, setSaveFailed] = useState(false)
  const submitted = useRef(false)
  const answersRef = useRef(answers)
  useEffect(() => { answersRef.current = answers }, [answers])

  useEffect(() => {
    let live = true
    sb.rpc('assess_start', { p_test: testId }).then(({ data, error }) => {
      if (!live) return
      if (error) return setError(error.message)
      const p = data as Paper
      setPaper(p)
      setAnswers(p.answers ?? {})
    })
    return () => { live = false }
  }, [sb, testId])

  const submit = useCallback(async (auto: boolean) => {
    if (submitted.current) return
    submitted.current = true
    const { data, error } = await sb.rpc('assess_submit', { p_test: testId, p_answers: answersRef.current, p_auto: auto })
    if (error) { submitted.current = false; setError(error.message); return }
    const r = data as { score: number; total: number }
    onDone(auto ? `Time is up. Your test was submitted automatically. Score: ${r.score} / ${r.total}.` : `Submitted. Your score: ${r.score} / ${r.total}.`)
  }, [sb, testId, onDone])

  // Countdown against the server deadline.
  useEffect(() => {
    if (!paper) return
    const offset = new Date(paper.server_now).getTime() - Date.now()
    const deadline = new Date(paper.deadline).getTime()
    const tick = () => {
      const ms = deadline - (Date.now() + offset)
      setLeft(ms)
      if (ms <= 0) submit(true)
    }
    tick()
    const t = setInterval(tick, 500)
    return () => clearInterval(t)
  }, [paper, submit])

  // Warn before leaving mid-test (answers are saved, but the clock keeps running).
  useEffect(() => {
    const warn = (e: BeforeUnloadEvent) => { if (!submitted.current) e.preventDefault() }
    window.addEventListener('beforeunload', warn)
    return () => window.removeEventListener('beforeunload', warn)
  }, [])

  async function choose(qid: number, choice: number) {
    setAnswers((a) => ({ ...a, [qid]: choice }))
    setSaving((n) => n + 1)
    const { error } = await sb.rpc('assess_save_answer', { p_test: testId, p_question: qid, p_choice: choice })
    setSaving((n) => n - 1)
    setSaveFailed(Boolean(error))
  }

  if (error) return (
    <div className={`${card} grid gap-4 max-w-xl`}>
      <p role="alert" className="text-destructive">{error}</p>
      <div><Button variant="ghost" onClick={() => onDone('')}>Back to my tests</Button></div>
    </div>
  )
  if (!paper || left == null) return <div className="min-h-64" aria-busy="true" />

  const q = paper.questions[index]
  const answered = paper.questions.filter((x) => answers[x.id] != null).length
  const low = left < 5 * 60 * 1000

  return (
    <div className="grid gap-6">
      <div className="sticky top-20 z-10 flex flex-wrap items-center justify-between gap-3 rounded-[var(--radius-lg)] border border-border bg-background/95 p-4 backdrop-blur">
        <div>
          <p className="eyebrow">{paper.title}</p>
          <p className="text-sm text-muted-foreground">{answered} of {paper.questions.length} answered{saving ? ' · saving…' : saveFailed ? ' · not saved, check your connection' : ' · saved'}</p>
        </div>
        <p className={cn('font-mono text-3xl tabular-nums', low && 'text-destructive')} role="timer" aria-live={low ? 'polite' : 'off'} aria-label="Time left">
          {formatCountdown(left)}
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-[1fr_17rem]">
        <fieldset className={`${card} grid gap-5`} key={q.id}>
          <legend className="sr-only">Question {index + 1}</legend>
          <p className="font-mono text-sm text-muted-foreground">Question {index + 1} of {paper.questions.length}</p>
          <div className="text-lg font-medium">{q.prompt.includes('\n') ? <PromptWithCode text={q.prompt} /> : q.prompt}</div>
          <div className="grid gap-3">
            {q.options.map((opt, i) => {
              const id = `q${q.id}-${i}`
              const on = answers[q.id] === i
              return (
                <label key={i} htmlFor={id} className={cn('flex cursor-pointer items-start gap-3 rounded-[var(--radius-md)] border p-4 transition-colors', on ? 'border-brand bg-muted' : 'border-border hover:bg-muted')}>
                  <input id={id} type="radio" name={`q${q.id}`} className="mt-1 accent-[var(--color-brand)]" checked={on} onChange={() => choose(q.id, i)} />
                  <span><span className="font-mono text-sm text-muted-foreground mr-2">{String.fromCharCode(65 + i)}.</span>{opt}</span>
                </label>
              )
            })}
          </div>
          <div className="flex flex-wrap gap-3 pt-2">
            <Button variant="ghost" disabled={index === 0} onClick={() => setIndex(index - 1)}>Previous</Button>
            {index < paper.questions.length - 1
              ? <Button onClick={() => setIndex(index + 1)}>Next</Button>
              : <Button onClick={() => setConfirming(true)}>Finish test</Button>}
          </div>
        </fieldset>

        <aside className={`${card} grid content-start gap-4`} aria-label="Question navigator">
          <p className="text-sm font-medium">Questions</p>
          <div className="grid grid-cols-5 gap-2">
            {paper.questions.map((x, i) => (
              <button key={x.id} type="button" onClick={() => setIndex(i)} aria-label={`Question ${i + 1}${answers[x.id] != null ? ', answered' : ''}`} aria-current={i === index}
                className={cn('h-10 rounded-md border font-mono text-sm', i === index ? 'border-brand' : 'border-border', answers[x.id] != null ? 'bg-[var(--button-primary-bg)] text-[var(--button-primary-fg)]' : 'bg-transparent')}>
                {i + 1}
              </button>
            ))}
          </div>
          {!confirming
            ? <Button variant="ghost" onClick={() => setConfirming(true)}>Submit test</Button>
            : (
              <div className="grid gap-3 rounded-[var(--radius-md)] border border-border p-3">
                <p className="text-sm">{answered < paper.questions.length ? `${paper.questions.length - answered} questions are unanswered. ` : ''}Submit now? You cannot change answers after this.</p>
                <div className="flex gap-2"><Button size="sm" onClick={() => submit(false)}>Yes, submit</Button><Button size="sm" variant="ghost" onClick={() => setConfirming(false)}>Keep going</Button></div>
              </div>
            )}
        </aside>
      </div>
    </div>
  )
}

/** Prompts with a code snippet: first line is the question, the rest is shown as code. */
function PromptWithCode({ text }: { text: string }) {
  const [head, ...rest] = text.split('\n\n')
  return (
    <>
      <span className="block">{head}</span>
      <code className="mt-3 block overflow-x-auto rounded-md bg-muted p-4 font-mono text-sm font-normal leading-relaxed whitespace-pre">{rest.join('\n\n')}</code>
    </>
  )
}

'use client'
import { useMemo, useState } from 'react'
import type React from 'react'
import { marked } from 'marked'
import { Button } from '@/components/ui/button'
import { PASS_MARK, runJS, runPython, runSQL, type SqlResult } from '@/lib/handbook/runner'
import { cn } from '@/lib/utils'

type Problem = { title: string; difficulty?: string; prompt: string; starter?: string; solution?: string; tests?: string; expected?: string }
export type PracticeSet = { lang: string; schema?: string; problems: Problem[] }

/** Compiled languages can't run in the browser: same as the original handbook, show how to run them locally. */
const LOCAL: Record<string, { name: string; cmd: string }> = {
  java: { name: 'Java', cmd: 'javac Main.java && java Main' },
  cpp: { name: 'C++', cmd: 'g++ file.cpp && ./a.out' },
  csharp: { name: 'C#', cmd: 'dotnet new console && dotnet run' },
}

/** Practice must be typed by hand: block paste, drop, copy, cut and the context menu (a deterrent, not a lock). */
const noCopy = {
  onCopy: (e: React.ClipboardEvent) => e.preventDefault(),
  onCut: (e: React.ClipboardEvent) => e.preventDefault(),
  onPaste: (e: React.ClipboardEvent) => e.preventDefault(),
  onDrop: (e: React.DragEvent) => e.preventDefault(),
  onContextMenu: (e: React.MouseEvent) => e.preventDefault(),
}

type Out = { text?: string; table?: SqlResult[]; html?: string; ok?: boolean; bad?: boolean }

function sameResults(a?: SqlResult[], b?: SqlResult[]) {
  const last = (r?: SqlResult[]) => (r?.length ? r[r.length - 1].values : [])
  const norm = (rows: unknown[][]) => rows.map((r) => JSON.stringify(r)).sort()
  return JSON.stringify(norm(last(a))) === JSON.stringify(norm(last(b)))
}

export function Practice({ set }: { set: PracticeSet }) {
  const [i, setI] = useState(0)
  return (
    <div className="grid gap-6">
      <div className="flex flex-wrap gap-2">
        {set.problems.map((p, n) => (
          <button key={n} onClick={() => setI(n)} aria-current={n === i ? 'true' : undefined}
            className="min-h-10 rounded-full border border-border px-4 text-sm aria-[current=true]:border-[var(--color-signal)] aria-[current=true]:text-brand">
            {n + 1}. {p.title}
          </button>
        ))}
      </div>
      <Editor key={`${set.lang}-${i}`} lang={set.lang} schema={set.schema} p={set.problems[i]} />
    </div>
  )
}

function Editor({ lang, schema, p }: { lang: string; schema?: string; p: Problem }) {
  const [code, setCode] = useState(p.starter ?? '')
  const [out, setOut] = useState<Out | null>(null)
  const [busy, setBusy] = useState(false)
  const [showSol, setShowSol] = useState(false)
  const prompt = useMemo(() => marked.parse(p.prompt, { async: false }) as string, [p.prompt])
  const local = LOCAL[lang]
  const canCheck = (lang === 'python' || lang === 'javascript') ? Boolean(p.tests) : lang === 'sql' && Boolean(p.solution)

  async function run(check: boolean) {
    setBusy(true)
    try {
      if (lang === 'python' || lang === 'javascript') {
        const src = check && p.tests ? `${code}\n\n${p.tests}` : code
        const text = lang === 'python' ? await runPython(src, (s) => setOut({ text: s })) : await runJS(src)
        const ok = check && text.includes(PASS_MARK)
        setOut({ text, ok, bad: check && !ok })
      } else if (lang === 'sql') {
        const mine = await runSQL(schema, code)
        if (mine.error) return setOut({ text: 'Error: ' + mine.error, bad: true })
        if (!check) return setOut({ table: mine.results })
        const ref = await runSQL(schema, p.solution ?? '')
        const ok = sameResults(mine.results, ref.results)
        setOut({ table: mine.results, ok, bad: !ok, text: ok ? 'Correct! Your result matches the expected rows.' : 'Not quite. Your rows differ from the expected result.' })
      } else if (lang === 'html') {
        setOut({ html: code })
      }
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="grid gap-4">
      <div className="flex flex-wrap items-baseline gap-3">
        <h3 className="text-h3 font-heading">{p.title}</h3>
        {p.difficulty && <span className="eyebrow">{p.difficulty}</span>}
      </div>
      <div className="hb-prose select-none" {...noCopy} dangerouslySetInnerHTML={{ __html: prompt }} />
      <p className="text-xs text-muted-foreground">Copy and paste are turned off here. Type your code yourself, that is how it sticks.</p>
      {lang === 'sql' && schema && (
        <details className="rounded-md border border-border p-3"><summary className="cursor-pointer text-sm">Tables used</summary>
          <pre className="mt-2 overflow-x-auto text-xs">{schema}</pre></details>
      )}
      <label className="sr-only" htmlFor="code">Your code</label>
      <textarea id="code" {...noCopy} value={code} onChange={(e) => setCode(e.target.value)} spellCheck={false}
        onKeyDown={(e) => {
          if (e.key === 'Tab') { e.preventDefault(); const t = e.currentTarget, s = t.selectionStart; setCode(code.slice(0, s) + '  ' + code.slice(t.selectionEnd)); requestAnimationFrame(() => { t.selectionStart = t.selectionEnd = s + 2 }) }
          if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) { e.preventDefault(); run(false) }
        }}
        className="min-h-72 w-full rounded-[var(--radius-md)] border border-border bg-muted p-4 font-mono text-sm leading-relaxed text-foreground focus-visible:outline-2" />
      <div className="flex flex-wrap gap-3">
        {!local && <Button size="sm" disabled={busy} onClick={() => run(false)}>{lang === 'html' ? 'Preview' : 'Run'}</Button>}
        {canCheck && <Button size="sm" variant="ghost" disabled={busy} onClick={() => run(true)}>Check</Button>}
        <Button size="sm" variant="ghost" onClick={() => { setCode(p.starter ?? ''); setOut(null) }}>Reset</Button>
        {p.solution && <Button size="sm" variant="link" onClick={() => setShowSol(!showSol)}>{showSol ? 'Hide solution' : 'Show solution'}</Button>}
      </div>
      {local && <p className="text-sm text-muted-foreground">{local.name} is compiled, so it can&apos;t run in the browser. Run it on your computer with <code>{local.cmd}</code>, then compare with the solution and expected output.</p>}
      {out && (
        <div role="status" className={cn('rounded-[var(--radius-md)] border p-4 grid gap-3', out.ok ? 'border-[var(--color-signal)]' : out.bad ? 'border-destructive' : 'border-border')}>
          {out.ok && <p className="font-semibold text-brand">All tests passed. Well done!</p>}
          {out.text && <pre className="whitespace-pre-wrap font-mono text-sm">{out.text}</pre>}
          {out.table && (out.table.length ? out.table.map((r, n) => (
            <div key={n} className="overflow-x-auto"><table className="text-sm">
              <thead><tr>{r.columns.map((c) => <th key={c} className="border border-border px-3 py-1 text-left">{c}</th>)}</tr></thead>
              <tbody>{r.values.map((row, k) => <tr key={k}>{row.map((v, j) => <td key={j} className="border border-border px-3 py-1">{v === null ? 'NULL' : String(v)}</td>)}</tr>)}</tbody>
            </table><p className="mt-1 text-xs text-muted-foreground">{r.values.length} row(s)</p></div>
          )) : <p className="text-sm">Query ran. No rows returned.</p>)}
          {out.html !== undefined && <iframe title="Preview" sandbox="allow-scripts allow-modals" srcDoc={out.html} className="h-80 w-full rounded-md bg-white" />}
        </div>
      )}
      {p.expected && <div><p className="eyebrow">Expected output</p><pre {...noCopy} className="select-none mt-2 overflow-x-auto rounded-md bg-muted p-4 text-sm">{p.expected}</pre></div>}
      {showSol && p.solution && <pre {...noCopy} className="select-none overflow-x-auto rounded-md bg-muted p-4 text-sm"><code>{p.solution}</code></pre>}
    </div>
  )
}

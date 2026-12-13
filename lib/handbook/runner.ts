'use client'
/* In-browser code runners, ported from the CS Handbook: JavaScript (Web Worker), Python (Pyodide in a Worker),
 * SQL (sql.js / SQLite), HTML/CSS (sandboxed iframe). Nothing runs on our servers. */

const PYODIDE_URL = 'https://cdn.jsdelivr.net/pyodide/v0.26.2/full/pyodide.js'
const SQLJS_BASE = 'https://cdnjs.cloudflare.com/ajax/libs/sql.js/1.10.3/'
const TIMEOUT_MS = 10000
const timedOut = `Timed out after ${TIMEOUT_MS / 1000}s (infinite loop?)`

function workerFrom(src: string) {
  const url = URL.createObjectURL(new Blob([src], { type: 'text/javascript' }))
  return { w: new Worker(url), url }
}

const JS_WORKER = `(${function jsWorkerMain() {
  const fmt = (v: unknown) => {
    if (typeof v === 'string') return v
    if (v instanceof Error) return v.name + ': ' + v.message
    try { return JSON.stringify(v) } catch { return String(v) }
  }
  self.onmessage = async (e: MessageEvent<string>) => {
    const out: string[] = []
    const log = (...a: unknown[]) => out.push(a.map(fmt).join(' '))
    const c = { log, info: log, warn: log, debug: log, table: log, error: (...a: unknown[]) => out.push('Error: ' + a.map(fmt).join(' ')) }
    try {
      const AsyncFunction = Object.getPrototypeOf(async function () {}).constructor
      await new AsyncFunction('console', e.data)(c)
    } catch (err) {
      const x = err as Error
      out.push('Error: ' + (x && x.name ? x.name + ': ' + x.message : String(err)))
    }
    self.postMessage(out.join('\n'))
  }
}.toString()})()`

export function runJS(code: string): Promise<string> {
  return new Promise((resolve) => {
    const { w, url } = workerFrom(JS_WORKER)
    const done = (s: string) => { clearTimeout(t); w.terminate(); URL.revokeObjectURL(url); resolve(s) }
    const t = setTimeout(() => done(timedOut), TIMEOUT_MS)
    w.onmessage = (e) => done(e.data || '(no output)')
    w.onerror = (e) => done('Error: ' + e.message)
    w.postMessage(code)
  })
}

const PY_WORKER = `importScripts(${JSON.stringify(PYODIDE_URL)});
let py = null;
const ready = loadPyodide().then(p => { py = p; self.postMessage({ ready: true }); });
self.onmessage = async e => {
  await ready;
  const out = [];
  py.setStdout({ batched: s => out.push(s) });
  py.setStderr({ batched: s => out.push(s) });
  const g = py.globals.get('dict')();
  g.set('__name__', '__main__');
  try { await py.runPythonAsync(e.data, { globals: g }); }
  catch (err) { const m = String(err.message || err); const i = m.lastIndexOf('File "<exec>"'); out.push('Error: ' + (i >= 0 ? m.slice(i) : m).trim()); }
  finally { g.destroy(); }
  self.postMessage({ out: out.join('\\n') });
};`

let py: Worker | null = null
let pyReady: Promise<void> | null = null

export async function runPython(code: string, onStatus?: (s: string) => void): Promise<string> {
  if (!py) {
    py = workerFrom(PY_WORKER).w
    onStatus?.('Loading Python (first run only, about 10 MB)…')
    const w = py
    pyReady = new Promise((res, rej) => {
      w.onmessage = (e) => { if (e.data?.ready) res() }
      w.onerror = (e) => { py = null; rej(e) }
    })
  }
  try { await pyReady } catch { return 'Error: could not load Python. Check your internet connection.' }
  onStatus?.('Running…')
  const w = py!
  return new Promise((resolve) => {
    const t = setTimeout(() => { w.terminate(); py = null; pyReady = null; resolve(timedOut) }, TIMEOUT_MS)
    w.onmessage = (e) => { if (e.data && 'out' in e.data) { clearTimeout(t); resolve(e.data.out || '(no output)') } }
    w.postMessage(code)
  })
}

type SqlJs = { Database: new () => { run(s: string): void; exec(s: string): SqlResult[]; close(): void } }
export type SqlResult = { columns: string[]; values: unknown[][] }
let sqlPromise: Promise<SqlJs> | null = null

function loadSQL(): Promise<SqlJs> {
  if (sqlPromise) return sqlPromise
  sqlPromise = new Promise((resolve, reject) => {
    const s = document.createElement('script')
    s.src = SQLJS_BASE + 'sql-wasm.js'
    s.onload = () => (window as unknown as { initSqlJs: (o: object) => Promise<SqlJs> }).initSqlJs({ locateFile: (f: string) => SQLJS_BASE + f }).then(resolve, reject)
    s.onerror = () => { sqlPromise = null; reject(new Error('Could not load the SQL engine')) }
    document.head.appendChild(s)
  })
  return sqlPromise
}

export async function runSQL(seed: string | undefined, query: string): Promise<{ results?: SqlResult[]; error?: string }> {
  let SQL: SqlJs
  try { SQL = await loadSQL() } catch (e) { return { error: (e as Error).message } }
  const db = new SQL.Database()
  try {
    if (seed) db.run(seed)
    return { results: db.exec(query) }
  } catch (err) {
    return { error: (err as Error).message }
  } finally {
    db.close()
  }
}

export const PASS_MARK = 'ALL TESTS PASSED'

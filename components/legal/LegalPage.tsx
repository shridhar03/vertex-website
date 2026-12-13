import type { ReactNode } from 'react'
import { legal } from '@/content/legal'

export function LegalPage({ title, intro, children }: { title: string; intro?: ReactNode; children: ReactNode }) {
  return (
    <article className="container-v section-v pt-32 md:pt-40">
      <p className="eyebrow">Legal</p>
      <h1 className="mt-3 text-h2 font-display uppercase">{title}</h1>
      <p className="mt-3 text-sm text-muted-foreground">Effective {legal.effective}</p>
      {intro && <div className="mt-6 max-w-3xl text-lg text-muted-foreground">{intro}</div>}
      <div className="hb-prose mt-10 max-w-3xl [&_h2]:text-xl">{children}</div>
    </article>
  )
}

export function Table({ head, rows }: { head: string[]; rows: string[][] }) {
  return (
    <table>
      <thead><tr>{head.map((h) => <th key={h} scope="col">{h}</th>)}</tr></thead>
      <tbody>{rows.map((r, i) => <tr key={i}>{r.map((c, j) => <td key={j}>{c}</td>)}</tr>)}</tbody>
    </table>
  )
}

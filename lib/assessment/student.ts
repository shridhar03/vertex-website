import type { MyTest } from './types'

/** What a student should see for one assigned test. Pure, so it is easy to test. */
export type TestView =
  | { kind: 'upcoming'; opensAt: string | null }
  | { kind: 'open' }
  | { kind: 'resume' }
  | { kind: 'missed' }
  | { kind: 'awaiting'; score: number; total: number; closesAt: string | null }
  | { kind: 'final'; score: number; total: number; headline: string | null }

export function testView(t: MyTest): TestView {
  if (t.status === 'in_progress') return { kind: 'resume' }
  if (t.status === 'open') return { kind: 'open' }
  if (t.status === 'not_open') return { kind: 'upcoming', opensAt: t.opens_at }
  if (t.status === 'closed') return { kind: 'missed' }
  const score = t.score ?? 0
  if (!t.results_final) return { kind: 'awaiting', score, total: t.total, closesAt: t.closes_at }
  // Selection notice only for the top N of the technical test. Everyone else sees only their own score (no ranks).
  const headline = t.test_id === 'technical' && t.selected ? 'You are selected for the next round' : null
  return { kind: 'final', score, total: t.total, headline }
}

import { describe, expect, it } from 'vitest'
import { readFileSync } from 'node:fs'
import { formatCountdown, fromLocalInput, percent, toLocalInput } from '@/lib/assessment/format'
import { testView } from '@/lib/assessment/student'
import type { MyTest } from '@/lib/assessment/types'

const base: MyTest = {
  test_id: 'technical', title: 'Technical Aptitude Test', description: '', duration_minutes: 20, question_count: 20,
  opens_at: '2027-01-05T04:30:00Z', closes_at: '2027-01-05T06:30:00Z', status: 'submitted', started_at: null, deadline: null,
  submitted_at: '2027-01-05T05:00:00Z', score: 17, total: 20, results_final: true, my_rank: 3, qualified: null, selected: true,
}

describe('formatCountdown', () => {
  it('formats minutes and seconds and never goes negative', () => {
    expect(formatCountdown(30 * 60 * 1000)).toBe('30:00')
    expect(formatCountdown(61_001)).toBe('01:02')
    expect(formatCountdown(-5000)).toBe('00:00')
    expect(formatCountdown(3_725_000)).toBe('1:02:05')
  })
})

describe('datetime-local helpers', () => {
  it('round-trips', () => {
    const iso = '2027-01-05T04:30:00.000Z'
    expect(fromLocalInput(toLocalInput(iso))).toBe(iso)
    expect(fromLocalInput('')).toBeNull()
    expect(toLocalInput(null)).toBe('')
  })
  it('percent', () => { expect(percent(15, 30)).toBe('50%'); expect(percent(null, 30)).toBe('') })
})

describe('testView', () => {
  it('shows the selection notice to the technical top N once results are final', () => {
    expect(testView(base)).toEqual({ kind: 'final', score: 17, total: 20, headline: 'You are selected for the next round' })
  })
  it('shows only the score to students who are not selected, and never a rank', () => {
    const v = testView({ ...base, selected: false })
    expect(v).toEqual({ kind: 'final', score: 17, total: 20, headline: null })
    expect(JSON.stringify(v)).not.toContain('rank')
  })
  it('never announces selection on the aptitude test', () => {
    expect(testView({ ...base, test_id: 'aptitude', selected: null, qualified: true })).toMatchObject({ headline: null })
  })
  it('waits for the close time before results are final', () => {
    expect(testView({ ...base, results_final: false })).toEqual({ kind: 'awaiting', score: 17, total: 20, closesAt: base.closes_at })
  })
  it('maps the other states', () => {
    expect(testView({ ...base, status: 'open' }).kind).toBe('open')
    expect(testView({ ...base, status: 'in_progress' }).kind).toBe('resume')
    expect(testView({ ...base, status: 'not_open' }).kind).toBe('upcoming')
    expect(testView({ ...base, status: 'closed' }).kind).toBe('missed')
  })
})

describe('question bank migration', () => {
  const sql = readFileSync('supabase/migrations/20261230000100_assessment_questions.sql', 'utf8')
  const rows = [...sql.matchAll(/^\s+\('(aptitude|technical)', '(easy|moderate|difficult)', /gm)].map((m) => `${m[1]}:${m[2]}`)
  const count = (k: string) => rows.filter((r) => r === k).length
  it('has enough questions for the default mixes (15/10/5 and 10/6/4)', () => {
    expect(count('aptitude:easy')).toBeGreaterThanOrEqual(15)
    expect(count('aptitude:moderate')).toBeGreaterThanOrEqual(10)
    expect(count('aptitude:difficult')).toBeGreaterThanOrEqual(5)
    expect(count('technical:easy')).toBeGreaterThanOrEqual(10)
    expect(count('technical:moderate')).toBeGreaterThanOrEqual(6)
    expect(count('technical:difficult')).toBeGreaterThanOrEqual(4)
  })
  it('keeps answers out of anything the browser bundle imports', () => {
    expect(readFileSync('components/assessment/TestRunner.tsx', 'utf8')).not.toContain('correct_index')
    expect(readFileSync('components/assessment/StudentPortal.tsx', 'utf8')).not.toContain('assess_questions')
  })
})

describe('assessment migration', () => {
  const sql = readFileSync('supabase/migrations/20261230000000_assessment.sql', 'utf8')
  it('never grants students direct access to questions', () => {
    expect(sql).toMatch(/revoke all on public\.assess_questions from anon, authenticated/)
    expect(sql).not.toMatch(/grant [a-z, ]+ on public\.assess_questions/i)
  })
  it('defaults to 30 min / 15-10-5 / top 25 and 20 min / 10-6-4 / top 15', () => {
    expect(sql).toContain("('aptitude', 'Company Aptitude Test', 'Quantitative, logical and verbal reasoning.', 30, 15, 10, 5, 25)")
    expect(sql).toContain("('technical', 'Technical Aptitude Test', 'Programming, data structures, databases, OOP and web basics.', 20, 10, 6, 4, 15)")
  })
  it('breaks ties by earlier submission', () => {
    expect(sql).toContain('order by a.score desc, a.submitted_at asc')
  })
})

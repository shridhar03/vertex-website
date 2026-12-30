/** Shapes returned by the assess_* database functions (see supabase/migrations/20261230000000_assessment.sql). */
export type TestId = 'aptitude' | 'technical'
export type TestStatus = 'not_open' | 'open' | 'in_progress' | 'submitted' | 'closed'

export type MyTest = {
  test_id: TestId
  title: string
  description: string
  duration_minutes: number
  question_count: number
  opens_at: string | null
  closes_at: string | null
  status: TestStatus
  started_at: string | null
  deadline: string | null
  submitted_at: string | null
  score: number | null
  total: number
  results_final: boolean
  my_rank: number | null
  qualified: boolean | null
  selected: boolean | null
}

export type Paper = {
  test_id: TestId
  title: string
  deadline: string
  server_now: string
  answers: Record<string, number>
  questions: { id: number; prompt: string; options: string[] }[]
}

export type TestConfig = {
  id: TestId
  title: string
  duration_minutes: number
  easy_count: number
  moderate_count: number
  difficult_count: number
  question_count: number
  opens_at: string | null
  closes_at: string | null
  advance_top: number
  qualifiers_assigned_at: string | null
}

export type LeaderRow = {
  rank: number
  user_id: string
  full_name: string
  phone: string
  email: string
  college: string | null
  batch: string | null
  roll_no: string | null
  score: number
  total: number
  submitted_at: string
  auto_submitted: boolean
  advances: boolean
  results_final: boolean
}

export type AdminStudent = {
  user_id: string
  full_name: string
  phone: string
  email: string
  college: string | null
  batch: string | null
  roll_no: string | null
  created_at: string
  admin_created: boolean
  aptitude_assigned: boolean
  aptitude_score: number | null
  technical_assigned: boolean
  technical_score: number | null
}

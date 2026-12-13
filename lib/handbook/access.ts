export type AccessStatus = 'pending' | 'approved' | 'rejected'

export type AccessRow = {
  user_id: string
  full_name: string
  phone: string
  course: 'python' | 'java' | 'handbook-only'
  payment_reference: string
  status: AccessStatus
  approved_at: string | null
  expires_at: string | null
  note: string | null
  created_at: string
}

export type AccessState =
  | { kind: 'none' }
  | { kind: 'pending' | 'rejected'; row: AccessRow }
  | { kind: 'active'; row: AccessRow; daysLeft: number }
  | { kind: 'expired'; row: AccessRow }

const DAY = 86_400_000

/** Mirrors has_handbook_access() in SQL, for display only. The database is what enforces access. */
export function accessState(row: AccessRow | null, now = new Date()): AccessState {
  if (!row) return { kind: 'none' }
  if (row.status !== 'approved') return { kind: row.status, row }
  const end = row.expires_at ? new Date(row.expires_at) : null
  if (!end || end <= now) return { kind: 'expired', row }
  return { kind: 'active', row, daysLeft: Math.ceil((end.getTime() - now.getTime()) / DAY) }
}

export function formatDate(iso: string | null) {
  return iso ? new Date(iso).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' }) : ''
}

/**
 * Free mode: the handbook is open to everyone and loads from the static public/handbook-data/subjects.json.
 * Set to false to switch back to paid access (accounts + approval + RLS-protected content in Supabase),
 * and delete public/handbook-data/ so the content is no longer public.
 */
export const HANDBOOK_FREE = true

export const BATCH_START = '20 December 2026'

export type Subject = {
  id: string
  name: string
  icon: string | null
  color: string | null
  category: string | null
  description: string | null
  sort: number
  data: {
    topics?: { title: string; content: string }[]
    facts?: string[]
    interview?: { q: string; a: string; level?: string }[]
    quiz?: { q: string; options: string[]; answer: number; explain?: string }[]
    practice?: { lang: string; problems: { title: string; difficulty?: string; prompt: string; starter?: string; solution?: string }[] }
  }
}

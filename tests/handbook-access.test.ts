import { describe, expect, it } from 'vitest'
import { accessState, type AccessRow } from '@/lib/handbook/access'

const base: AccessRow = {
  user_id: 'u', full_name: 'A B', phone: '+919999999999', course: 'python', payment_reference: 'UPI123',
  status: 'pending', approved_at: null, expires_at: null, note: null, created_at: '2026-12-13T00:00:00Z',
}

describe('accessState', () => {
  it('no request', () => expect(accessState(null).kind).toBe('none'))
  it('pending and rejected', () => {
    expect(accessState(base).kind).toBe('pending')
    expect(accessState({ ...base, status: 'rejected' }).kind).toBe('rejected')
  })
  it('active for one year from approval', () => {
    const row = { ...base, status: 'approved' as const, approved_at: '2026-12-20T00:00:00Z', expires_at: '2027-12-20T00:00:00Z' }
    const s = accessState(row, new Date('2026-12-21T00:00:00Z'))
    expect(s.kind).toBe('active')
    if (s.kind === 'active') expect(s.daysLeft).toBe(364)
    expect(accessState(row, new Date('2027-12-20T00:00:01Z')).kind).toBe('expired')
  })
})

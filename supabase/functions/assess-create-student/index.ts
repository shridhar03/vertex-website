/* eslint-disable @typescript-eslint/ban-ts-comment */
// @ts-nocheck -- Deno runtime file (npm: specifiers, Deno global); not type-checked by the Next.js tsconfig.
import { createClient } from 'npm:@supabase/supabase-js@2'
import { createHandler } from './handler.ts'

const url = Deno.env.get('SUPABASE_URL')!
const admin = createClient(url, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!, { auth: { persistSession: false } })
const anonKey = Deno.env.get('SUPABASE_ANON_KEY')!

const allowedOrigins = [
  ...(Deno.env.get('ALLOWED_ORIGIN') ?? '').split(',').map((s) => s.trim()).filter(Boolean),
  'http://localhost:3000',
  // Public site origins (not secrets)
  'https://vertextechnologiesatara.online',
  'https://www.vertextechnologiesatara.online',
  'https://www.vertextechnologiesatara.com',
  'https://vertextechnologiesatara.com',
  'https://shridhar03.github.io',
]

Deno.serve(createHandler({
  allowedOrigins,
  async staffIdFromToken(token) {
    // Ask the database as the caller, so the same staff rule as everywhere else applies.
    const asCaller = createClient(url, anonKey, { auth: { persistSession: false }, global: { headers: { Authorization: `Bearer ${token}` } } })
    const { data: user } = await asCaller.auth.getUser(token)
    if (!user?.user) return null
    const { data: isAdmin } = await asCaller.rpc('is_handbook_admin')
    return isAdmin === true ? user.user.id : null
  },
  async findStudent(s) {
    const { data, error } = await admin.from('assess_students').select('user_id, phone')
      .eq('college', s.college).eq('batch', s.batch).eq('roll_no', s.roll_no).maybeSingle()
    if (error) throw error
    return data
  },
  async phoneTaken(phone) {
    const { count, error } = await admin.from('assess_students').select('user_id', { count: 'exact', head: true }).eq('phone', phone)
    if (error) throw error
    return (count ?? 0) > 0
  },
  async setPassword(userId, password) {
    // Only students who registered with mobile + password (roster students); never staff or other accounts.
    const { data, error } = await admin.from('assess_students').select('user_id').eq('user_id', userId).not('college', 'is', null).maybeSingle()
    if (error) throw error
    if (!data) throw new Error('not a roster student')
    const { error: e2 } = await admin.auth.admin.updateUserById(userId, { password })
    if (e2) throw e2
  },
  async createUser(s, email, createdBy) {
    const { data, error } = await admin.auth.admin.createUser({
      email,
      password: s.password,
      email_confirm: true,
      user_metadata: { assess_student: 'true', full_name: s.full_name, phone: s.phone },
      // Roster identity lives in app metadata, which only the server can set.
      app_metadata: { college: s.college, batch: s.batch, roll_no: s.roll_no, ...(createdBy ? { created_by: createdBy } : {}) },
    })
    if (error || !data.user) {
      const exists = /already|registered|exists/i.test(error?.message ?? '')
      return { error: exists ? 'This mobile number is already registered. Sign in instead.' : (error?.message ?? 'Could not create the account.'), exists }
    }
    return { id: data.user.id }
  },
  async signInToken(userId) {
    const { data: u, error: e1 } = await admin.auth.admin.getUserById(userId)
    if (e1 || !u.user?.email) throw e1 ?? new Error('user not found')
    const { data, error } = await admin.auth.admin.generateLink({ type: 'magiclink', email: u.user.email })
    if (error || !data.properties?.hashed_token) throw error ?? new Error('no token')
    return data.properties.hashed_token
  },
  async assignAptitude(userId) {
    // Recorded as 'admin' (the table allows admin/auto); self sign-ups get Test 1 just as if staff had assigned it.
    const { error } = await admin.from('assess_assignments').upsert({ test_id: 'aptitude', user_id: userId, source: 'admin' }, { onConflict: 'test_id,user_id', ignoreDuplicates: true })
    if (error) throw error
  },
}))

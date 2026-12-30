# Student online assessment

Pages: `/assessment` (students) and `/assessment/admin` (staff). Staff are the Vertex Tech School admins
(`handbook_admin_emails` / `handbook_admins`), checked in the database on every call.

## Flow
1. Students create an account on `/assessment` with name, college, batch, roll number, mobile and a password typed twice. The `assess-create-student` edge function creates it (one account per mobile and per college + batch + roll number; the placeholder email derived from the mobile is never mailed), assigns Test 1 and returns a one-time token, so the student is signed in straight away. Later they sign in with mobile + password. Staff can add students and reset student passwords on the admin **Students** tab, and sign in with email and password on `/assessment/admin`.
2. Staff assign **Test 1 – Company Aptitude** (30 questions, 30 min, 15 easy / 10 moderate / 5 difficult) and set its open/close times.
3. Each student gets a random paper in that mix. The timer runs on the server; answers save as they are chosen and the test
   submits itself when time runs out (or at the close time, whichever is first). Score is calculated on submit.
4. The admin **Leaderboard** updates live as students submit (ties: earlier submission ranks higher).
5. When Test 1 closes, its **top 25** are assigned **Test 2 – Technical Aptitude** automatically (20 questions, 20 min, 10/6/4; editable).
6. When Test 2 closes, its **top 15** see "You are selected for the next round". Everyone else sees only their own score.
   "Close now and publish results" on the schedule tab ends a test early.

## Go-live checklist (Supabase project `vertex-technologies`)
1. Restore the project if it is paused.
2. Apply `supabase/migrations/20261230000000_assessment.sql`, `20261230000100_assessment_questions.sql` and `20261230000200_assessment_tweaks.sql`
   (`supabase db push`, or paste them into the SQL editor in order).
3. Deploy the staff function: `supabase functions deploy assess-create-student` (uses the built-in `SUPABASE_URL`,
   `SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`; set `ALLOWED_ORIGIN` to the site origin, e.g. `https://vertextechnologiesatara.online`).
4. Rebuild and upload the site (`SITE_URL=https://vertextechnologiesatara.online npm run build:hostinger`).

## Tests
- `npx vitest run tests/assessment` – UI logic, edge-function handler, migration checks.
- `PGHOST=… PGUSER=postgres bash scripts/assessment/test-sql.sh` – runs both rounds for 30 simulated students on a local Postgres 16.

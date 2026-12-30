-- Student assessment: Test 1 (Company Aptitude) -> top 25 get Test 2 (Technical Aptitude) -> top 15 selected for interview.
--
-- Security model
--   * Students sign up with Supabase Auth (or staff create them through the assess-create-student function).
--     A trigger copies name / phone / email into assess_students.
--   * Staff are the same people as Vertex Tech School admins: public.is_handbook_admin().
--   * Questions and correct answers are never readable by students. Every exam action goes through
--     SECURITY DEFINER functions below, which check the caller, the assignment and the time window on the server.
--   * Timers are enforced on the server: an attempt's deadline is min(start + duration, close time).
--     Answers are saved as the student goes; anything not submitted by the deadline is scored from the saved answers.
--   * Ranking: score high to low, ties broken by earlier submission time.

-- ---------------------------------------------------------------- staff
-- Staff = Vertex Tech School admins. These objects also come from the handbook migration; they are repeated here
-- (idempotently) because that migration has not been applied to the live project.
create table if not exists public.handbook_admins (
  user_id uuid primary key references auth.users (id) on delete cascade
);
alter table public.handbook_admins enable row level security;
revoke all on public.handbook_admins from anon, authenticated;

create table if not exists public.handbook_admin_emails (email text primary key check (email = lower(email)));
alter table public.handbook_admin_emails enable row level security;
revoke all on public.handbook_admin_emails from anon, authenticated;
insert into public.handbook_admin_emails (email) values ('vertextechnologie@gmail.com') on conflict do nothing;

create or replace function public.is_handbook_admin()
returns boolean language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.handbook_admins where user_id = (select auth.uid()))
      or exists (
        select 1 from auth.users u join public.handbook_admin_emails e on e.email = lower(u.email)
        where u.id = (select auth.uid()) and u.email_confirmed_at is not null
      );
$$;
revoke execute on function public.is_handbook_admin() from public, anon;
grant execute on function public.is_handbook_admin() to authenticated;

-- ---------------------------------------------------------------- tables

create table public.assess_students (
  user_id uuid primary key references auth.users (id) on delete cascade,
  full_name text not null check (char_length(full_name) between 2 and 80),
  phone text not null check (phone ~ '^\+?[0-9 ]{10,15}$'),
  email text not null,
  created_by uuid references auth.users (id),
  created_at timestamptz not null default now()
);
alter table public.assess_students enable row level security;
revoke all on public.assess_students from anon, authenticated;
grant select on public.assess_students to authenticated;
create policy "read own or admin" on public.assess_students for select to authenticated
  using (user_id = (select auth.uid()) or (select public.is_handbook_admin()));

create table public.assess_tests (
  id text primary key check (id in ('aptitude', 'technical')),
  title text not null,
  description text not null default '',
  duration_minutes int not null check (duration_minutes between 1 and 240),
  easy_count int not null check (easy_count >= 0),
  moderate_count int not null check (moderate_count >= 0),
  difficult_count int not null check (difficult_count >= 0),
  question_count int generated always as (easy_count + moderate_count + difficult_count) stored,
  opens_at timestamptz,
  closes_at timestamptz,
  -- aptitude: how many top scorers get the technical test. technical: how many are selected for interview.
  advance_top int not null check (advance_top > 0),
  -- technical only: when the qualifiers were assigned (set once, automatically after the aptitude test closes).
  qualifiers_assigned_at timestamptz,
  updated_at timestamptz not null default now(),
  check (closes_at is null or opens_at is null or closes_at > opens_at)
);
alter table public.assess_tests enable row level security;
revoke all on public.assess_tests from anon, authenticated;
grant select on public.assess_tests to authenticated;
create policy "signed-in read" on public.assess_tests for select to authenticated using (true);

insert into public.assess_tests (id, title, description, duration_minutes, easy_count, moderate_count, difficult_count, advance_top) values
  ('aptitude', 'Company Aptitude Test', 'Quantitative, logical and verbal reasoning.', 30, 15, 10, 5, 25),
  ('technical', 'Technical Aptitude Test', 'Programming, data structures, databases, OOP and web basics.', 20, 10, 6, 4, 15);

create table public.assess_questions (
  id bigint generated always as identity primary key,
  test_id text not null references public.assess_tests (id) on delete cascade,
  difficulty text not null check (difficulty in ('easy', 'moderate', 'difficult')),
  prompt text not null,
  options jsonb not null check (jsonb_typeof(options) = 'array' and jsonb_array_length(options) between 2 and 6),
  correct_index int not null,
  active boolean not null default true,
  created_at timestamptz not null default now(),
  check (correct_index >= 0 and correct_index < jsonb_array_length(options))
);
alter table public.assess_questions enable row level security;
revoke all on public.assess_questions from anon, authenticated;  -- no direct access at all, not even for admins
create index on public.assess_questions (test_id, difficulty) where active;

create table public.assess_assignments (
  test_id text not null references public.assess_tests (id) on delete cascade,
  user_id uuid not null references public.assess_students (user_id) on delete cascade,
  source text not null default 'admin' check (source in ('admin', 'auto')),
  assigned_at timestamptz not null default now(),
  primary key (test_id, user_id)
);
alter table public.assess_assignments enable row level security;
revoke all on public.assess_assignments from anon, authenticated;
grant select on public.assess_assignments to authenticated;
create policy "read own or admin" on public.assess_assignments for select to authenticated
  using (user_id = (select auth.uid()) or (select public.is_handbook_admin()));

create table public.assess_attempts (
  test_id text not null references public.assess_tests (id) on delete cascade,
  user_id uuid not null references public.assess_students (user_id) on delete cascade,
  question_ids bigint[] not null,
  answers jsonb not null default '{}'::jsonb,   -- { "<question id>": <option index> }
  started_at timestamptz not null default now(),
  deadline timestamptz not null,
  submitted_at timestamptz,
  auto_submitted boolean not null default false,
  score int,
  total int not null,
  primary key (test_id, user_id)
);
alter table public.assess_attempts enable row level security;
revoke all on public.assess_attempts from anon, authenticated;
grant select on public.assess_attempts to authenticated;
create policy "read own or admin" on public.assess_attempts for select to authenticated
  using (user_id = (select auth.uid()) or (select public.is_handbook_admin()));

-- ---------------------------------------------------------------- accounts

-- New auth users who signed up for the assessment (metadata assess_student = true) get a student row.
create or replace function public.assess_on_new_user()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if coalesce(new.raw_user_meta_data ->> 'assess_student', '') = 'true' then
    insert into public.assess_students (user_id, full_name, phone, email, created_by)
    values (
      new.id,
      trim(new.raw_user_meta_data ->> 'full_name'),
      trim(new.raw_user_meta_data ->> 'phone'),
      lower(new.email),
      nullif(new.raw_app_meta_data ->> 'created_by', '')::uuid  -- app metadata: only the server can set it
    )
    on conflict (user_id) do nothing;
  end if;
  return new;
end $$;
create trigger assess_on_new_user after insert on auth.users
  for each row execute function public.assess_on_new_user();

-- An existing account (e.g. a Vertex Tech School user) can join the assessment from the assessment page.
create or replace function public.assess_register(p_full_name text, p_phone text)
returns public.assess_students language plpgsql security definer set search_path = '' as $$
declare r public.assess_students;
begin
  if (select auth.uid()) is null then raise exception 'sign in first' using errcode = '42501'; end if;
  insert into public.assess_students (user_id, full_name, phone, email)
  select u.id, trim(p_full_name), trim(p_phone), lower(u.email) from auth.users u where u.id = (select auth.uid())
  on conflict (user_id) do update set full_name = excluded.full_name, phone = excluded.phone
  returning * into r;
  return r;
end $$;

-- ---------------------------------------------------------------- scoring helpers

create or replace function public.assess_score(p_question_ids bigint[], p_answers jsonb)
returns int language sql stable security definer set search_path = '' as $$
  select count(*)::int from public.assess_questions q
  where q.id = any (p_question_ids)
    and p_answers ? q.id::text
    and jsonb_typeof(p_answers -> q.id::text) = 'number'
    and (p_answers ->> q.id::text)::int = q.correct_index;
$$;

-- Grace period for answers that are in flight when the timer hits zero.
create or replace function public.assess_grace() returns interval language sql immutable as $$ select interval '30 seconds' $$;

-- Scores every attempt whose deadline (plus grace) has passed without a submit, using its saved answers.
create or replace function public.assess_finalize_due()
returns void language sql security definer set search_path = '' as $$
  update public.assess_attempts a
     set submitted_at = a.deadline,
         auto_submitted = true,
         score = public.assess_score(a.question_ids, a.answers)
   where a.submitted_at is null and a.deadline + public.assess_grace() < now();
$$;

-- Ranked results for one test (submitted attempts only). Rank 1 = best; ties go to the earlier submission.
create or replace function public.assess_ranked(p_test text)
returns table (rank int, user_id uuid, score int, total int, submitted_at timestamptz, auto_submitted boolean)
language sql stable security definer set search_path = '' as $$
  select (row_number() over (order by a.score desc, a.submitted_at asc, a.user_id))::int,
         a.user_id, a.score, a.total, a.submitted_at, a.auto_submitted
  from public.assess_attempts a
  where a.test_id = p_test and a.submitted_at is not null and a.score is not null;
$$;

-- After the aptitude test closes, assign the technical test to its top N. Runs once; safe to call often.
create or replace function public.assess_sync()
returns void language plpgsql security definer set search_path = '' as $$
declare apt public.assess_tests; tech public.assess_tests;
begin
  perform public.assess_finalize_due();
  select * into apt from public.assess_tests where id = 'aptitude';
  select * into tech from public.assess_tests where id = 'technical' for update;
  if tech.qualifiers_assigned_at is null and apt.closes_at is not null and apt.closes_at + public.assess_grace() < now() then
    insert into public.assess_assignments (test_id, user_id, source)
    select 'technical', r.user_id, 'auto' from public.assess_ranked('aptitude') r where r.rank <= apt.advance_top
    on conflict do nothing;
    update public.assess_tests set qualifiers_assigned_at = now() where id = 'technical';
  end if;
end $$;

-- ---------------------------------------------------------------- student functions

-- The caller's assigned tests, with window, attempt state, own score and (when final) own rank / selection.
create or replace function public.assess_my_tests()
returns table (
  test_id text, title text, description text, duration_minutes int, question_count int,
  opens_at timestamptz, closes_at timestamptz, status text,
  started_at timestamptz, deadline timestamptz, submitted_at timestamptz,
  score int, total int, results_final boolean, my_rank int, qualified boolean, selected boolean
)
language plpgsql security definer set search_path = '' as $$
declare me uuid := (select auth.uid());
begin
  if me is null then raise exception 'sign in first' using errcode = '42501'; end if;
  perform public.assess_sync();
  return query
  select t.id, t.title, t.description, t.duration_minutes, t.question_count, t.opens_at, t.closes_at,
         case
           when a.submitted_at is not null then 'submitted'
           when a.started_at is not null then 'in_progress'
           when t.opens_at is null or t.closes_at is null or now() < t.opens_at then 'not_open'
           when now() >= t.closes_at then 'closed'
           else 'open'
         end,
         a.started_at, a.deadline, a.submitted_at, a.score, coalesce(a.total, t.question_count),
         final.yes,
         case when final.yes then r.rank end,
         case when final.yes and t.id = 'aptitude' then coalesce(r.rank <= t.advance_top, false) end,
         case when final.yes and t.id = 'technical' then coalesce(r.rank <= t.advance_top, false) end
  from public.assess_assignments s
  join public.assess_tests t on t.id = s.test_id
  left join public.assess_attempts a on a.test_id = s.test_id and a.user_id = s.user_id
  left join lateral (select x.rank from public.assess_ranked(t.id) x where x.user_id = me) r on true
  cross join lateral (select (t.closes_at is not null and t.closes_at + public.assess_grace() < now()) as yes) final
  where s.user_id = me
  order by case t.id when 'aptitude' then 1 else 2 end;
end $$;

-- Starts (or resumes) the caller's attempt. Returns the questions WITHOUT answers, the saved answers and the deadline.
create or replace function public.assess_start(p_test text)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  me uuid := (select auth.uid());
  t public.assess_tests;
  a public.assess_attempts;
  ids bigint[];
begin
  if me is null then raise exception 'sign in first' using errcode = '42501'; end if;
  perform public.assess_finalize_due();
  if not exists (select 1 from public.assess_assignments where test_id = p_test and user_id = me) then
    raise exception 'This test is not assigned to you.' using errcode = '42501';
  end if;
  select * into t from public.assess_tests where id = p_test;
  select * into a from public.assess_attempts where test_id = p_test and user_id = me for update;

  if a.user_id is null then
    if t.opens_at is null or t.closes_at is null or now() < t.opens_at then raise exception 'This test is not open yet.'; end if;
    if now() >= t.closes_at then raise exception 'This test has closed.'; end if;
    select array_agg(id order by random()) into ids from (
      (select id from public.assess_questions where test_id = p_test and active and difficulty = 'easy' order by random() limit t.easy_count)
      union all
      (select id from public.assess_questions where test_id = p_test and active and difficulty = 'moderate' order by random() limit t.moderate_count)
      union all
      (select id from public.assess_questions where test_id = p_test and active and difficulty = 'difficult' order by random() limit t.difficult_count)
    ) picked;
    if coalesce(array_length(ids, 1), 0) < t.question_count then
      raise exception 'The question bank is not ready for this test. Please contact the institute.';
    end if;
    insert into public.assess_attempts (test_id, user_id, question_ids, deadline, total)
    values (p_test, me, ids, least(now() + make_interval(mins => t.duration_minutes), t.closes_at), t.question_count)
    returning * into a;
  end if;

  if a.submitted_at is not null then raise exception 'You have already submitted this test.'; end if;

  return jsonb_build_object(
    'test_id', t.id, 'title', t.title, 'deadline', a.deadline, 'server_now', now(), 'answers', a.answers,
    'questions', (
      select jsonb_agg(jsonb_build_object('id', q.id, 'prompt', q.prompt, 'options', q.options) order by o.ord)
      from unnest(a.question_ids) with ordinality o(qid, ord)
      join public.assess_questions q on q.id = o.qid
    )
  );
end $$;

-- Saves one answer while the attempt is running (p_choice null clears it).
create or replace function public.assess_save_answer(p_test text, p_question bigint, p_choice int)
returns void language plpgsql security definer set search_path = '' as $$
declare me uuid := (select auth.uid()); a public.assess_attempts;
begin
  select * into a from public.assess_attempts where test_id = p_test and user_id = me for update;
  if a.user_id is null then raise exception 'No attempt in progress.'; end if;
  if a.submitted_at is not null or now() > a.deadline + public.assess_grace() then raise exception 'Time is up.'; end if;
  if not (p_question = any (a.question_ids)) then raise exception 'Unknown question.'; end if;
  update public.assess_attempts
     set answers = case when p_choice is null then answers - p_question::text
                        else answers || jsonb_build_object(p_question::text, p_choice) end
   where test_id = p_test and user_id = me;
end $$;

-- Submits and scores. p_answers (optional) replaces the saved answers if it arrives before deadline + grace.
create or replace function public.assess_submit(p_test text, p_answers jsonb default null, p_auto boolean default false)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare me uuid := (select auth.uid()); a public.assess_attempts; late boolean;
begin
  select * into a from public.assess_attempts where test_id = p_test and user_id = me for update;
  if a.user_id is null then raise exception 'No attempt in progress.'; end if;
  if a.submitted_at is null then
    late := now() > a.deadline + public.assess_grace();
    if not late and p_answers is not null and jsonb_typeof(p_answers) = 'object' then
      a.answers := (select coalesce(jsonb_object_agg(k, v), '{}'::jsonb) from jsonb_each(p_answers) e(k, v)
                    where k ~ '^[0-9]+$' and k::bigint = any (a.question_ids) and jsonb_typeof(v) = 'number');
    end if;
    update public.assess_attempts
       set answers = a.answers,
           submitted_at = case when late then a.deadline else least(now(), a.deadline) end,
           auto_submitted = late or p_auto,
           score = public.assess_score(a.question_ids, a.answers)
     where test_id = p_test and user_id = me
    returning * into a;
  end if;
  return jsonb_build_object('score', a.score, 'total', a.total, 'submitted_at', a.submitted_at);
end $$;

-- ---------------------------------------------------------------- admin functions

create or replace function public.assess_require_admin() returns void language plpgsql stable security definer set search_path = '' as $$
begin
  if not public.is_handbook_admin() then raise exception 'not allowed' using errcode = '42501'; end if;
end $$;

-- Leaderboard with names. Also reports whether the results are final (test closed) and who advances.
create or replace function public.assess_leaderboard(p_test text)
returns table (rank int, user_id uuid, full_name text, phone text, email text, score int, total int,
               submitted_at timestamptz, auto_submitted boolean, advances boolean, results_final boolean)
language plpgsql security definer set search_path = '' as $$
begin
  perform public.assess_require_admin();
  perform public.assess_sync();
  return query
  select r.rank, r.user_id, s.full_name, s.phone, s.email, r.score, r.total, r.submitted_at, r.auto_submitted,
         r.rank <= t.advance_top,
         (t.closes_at is not null and t.closes_at + public.assess_grace() < now())
  from public.assess_ranked(p_test) r
  join public.assess_students s on s.user_id = r.user_id
  join public.assess_tests t on t.id = p_test
  order by r.rank;
end $$;

-- Students with their assignment / attempt state for both tests.
create or replace function public.assess_admin_students()
returns table (user_id uuid, full_name text, phone text, email text, created_at timestamptz, admin_created boolean,
               aptitude_assigned boolean, aptitude_score int, technical_assigned boolean, technical_score int)
language plpgsql security definer set search_path = '' as $$
begin
  perform public.assess_require_admin();
  perform public.assess_sync();
  return query
  select s.user_id, s.full_name, s.phone, s.email, s.created_at, s.created_by is not null,
         exists (select 1 from public.assess_assignments x where x.test_id = 'aptitude' and x.user_id = s.user_id),
         (select a.score from public.assess_attempts a where a.test_id = 'aptitude' and a.user_id = s.user_id),
         exists (select 1 from public.assess_assignments x where x.test_id = 'technical' and x.user_id = s.user_id),
         (select a.score from public.assess_attempts a where a.test_id = 'technical' and a.user_id = s.user_id)
  from public.assess_students s
  order by s.created_at desc;
end $$;

-- Assign / unassign the aptitude test. (The technical test is assigned automatically to the aptitude top N.)
create or replace function public.assess_assign(p_test text, p_users uuid[], p_assign boolean default true)
returns int language plpgsql security definer set search_path = '' as $$
declare n int;
begin
  perform public.assess_require_admin();
  if p_test <> 'aptitude' then raise exception 'The technical test is assigned automatically to the top scorers of the aptitude test.'; end if;
  if p_assign then
    insert into public.assess_assignments (test_id, user_id, source)
    select p_test, u, 'admin' from unnest(p_users) u
    where exists (select 1 from public.assess_students s where s.user_id = u)
    on conflict do nothing;
  else
    delete from public.assess_assignments x
    where x.test_id = p_test and x.user_id = any (p_users)
      and not exists (select 1 from public.assess_attempts a where a.test_id = p_test and a.user_id = x.user_id);
  end if;
  get diagnostics n = row_count;
  return n;
end $$;

-- Update schedule, duration, mix and cut-off for a test.
create or replace function public.assess_update_test(
  p_test text, p_opens_at timestamptz, p_closes_at timestamptz, p_duration int,
  p_easy int, p_moderate int, p_difficult int, p_advance_top int)
returns public.assess_tests language plpgsql security definer set search_path = '' as $$
declare r public.assess_tests; have record;
begin
  perform public.assess_require_admin();
  if exists (select 1 from public.assess_attempts where test_id = p_test) then
    -- Once anyone has started, only the window may change (e.g. extend, or close early to publish results).
    select * into r from public.assess_tests where id = p_test;
    if p_duration <> r.duration_minutes or p_easy <> r.easy_count or p_moderate <> r.moderate_count
       or p_difficult <> r.difficult_count or p_advance_top <> r.advance_top then
      raise exception 'Students have already started this test, so only the open and close times can change now.';
    end if;
  end if;
  if p_test = 'aptitude' and (select qualifiers_assigned_at from public.assess_tests where id = 'technical') is not null
     and p_closes_at is distinct from (select closes_at from public.assess_tests where id = 'aptitude') then
    raise exception 'The top scorers have already been moved to the technical test, so the aptitude test can no longer be reopened.';
  end if;
  select count(*) filter (where difficulty = 'easy') e, count(*) filter (where difficulty = 'moderate') m,
         count(*) filter (where difficulty = 'difficult') d
    into have from public.assess_questions where test_id = p_test and active;
  if p_easy > have.e or p_moderate > have.m or p_difficult > have.d then
    raise exception 'The question bank has % easy, % moderate and % difficult questions for this test.', have.e, have.m, have.d;
  end if;
  update public.assess_tests
     set opens_at = p_opens_at, closes_at = p_closes_at, duration_minutes = p_duration,
         easy_count = p_easy, moderate_count = p_moderate, difficult_count = p_difficult,
         advance_top = p_advance_top, updated_at = now()
   where id = p_test
  returning * into r;
  return r;
end $$;

-- Question bank size per test and difficulty.
create or replace function public.assess_bank()
returns table (test_id text, difficulty text, n int)
language plpgsql security definer set search_path = '' as $$
begin
  perform public.assess_require_admin();
  return query select q.test_id, q.difficulty, count(*)::int from public.assess_questions q where q.active group by 1, 2 order by 1, 2;
end $$;

-- Add a question to a bank.
create or replace function public.assess_add_question(p_test text, p_difficulty text, p_prompt text, p_options jsonb, p_correct int)
returns bigint language plpgsql security definer set search_path = '' as $$
declare new_id bigint;
begin
  perform public.assess_require_admin();
  insert into public.assess_questions (test_id, difficulty, prompt, options, correct_index)
  values (p_test, p_difficulty, trim(p_prompt), p_options, p_correct) returning id into new_id;
  return new_id;
end $$;

-- ---------------------------------------------------------------- grants

do $$
declare f text;
begin
  foreach f in array array[
    'assess_register(text, text)', 'assess_my_tests()', 'assess_start(text)', 'assess_save_answer(text, bigint, integer)',
    'assess_submit(text, jsonb, boolean)', 'assess_leaderboard(text)', 'assess_admin_students()',
    'assess_assign(text, uuid[], boolean)', 'assess_update_test(text, timestamptz, timestamptz, integer, integer, integer, integer, integer)',
    'assess_bank()', 'assess_add_question(text, text, text, jsonb, integer)'
  ] loop
    execute format('revoke execute on function public.%s from public, anon', f);
    execute format('grant execute on function public.%s to authenticated', f);
  end loop;
  -- Internal helpers: not callable through the API.
  foreach f in array array[
    'assess_on_new_user()', 'assess_score(bigint[], jsonb)', 'assess_finalize_due()', 'assess_ranked(text)',
    'assess_sync()', 'assess_require_admin()'
  ] loop
    execute format('revoke execute on function public.%s from public, anon, authenticated', f);
  end loop;
end $$;

-- Students register with name, college, batch, roll number, mobile and a password, and sign in with mobile + password.
-- The assess-create-student edge function creates the account (placeholder email derived from the mobile, never
-- mailed) and returns a one-time sign-in token.

alter table public.assess_students
  add column if not exists college text check (college is null or char_length(college) between 2 and 120),
  add column if not exists batch text check (batch is null or char_length(batch) between 1 and 40),
  add column if not exists roll_no text check (roll_no is null or char_length(roll_no) between 1 and 20);

-- One account per college + batch + roll number (values are stored normalised: trimmed, single spaces, upper case).
create unique index if not exists assess_students_roster_key on public.assess_students (college, batch, roll_no)
  where college is not null and batch is not null and roll_no is not null;

-- One roster account per mobile number.
create unique index if not exists assess_students_roster_phone on public.assess_students (phone) where college is not null;

alter table public.assess_assignments drop constraint if exists assess_assignments_source_check;
alter table public.assess_assignments add constraint assess_assignments_source_check check (source in ('admin', 'auto', 'login'));

create or replace function public.assess_on_new_user()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if coalesce(new.raw_user_meta_data ->> 'assess_student', '') = 'true' then
    insert into public.assess_students (user_id, full_name, phone, email, created_by, college, batch, roll_no)
    values (
      new.id,
      trim(new.raw_user_meta_data ->> 'full_name'),
      trim(new.raw_user_meta_data ->> 'phone'),
      lower(new.email),
      nullif(new.raw_app_meta_data ->> 'created_by', '')::uuid,  -- app metadata: only the server can set it
      nullif(new.raw_app_meta_data ->> 'college', ''),
      nullif(new.raw_app_meta_data ->> 'batch', ''),
      nullif(new.raw_app_meta_data ->> 'roll_no', '')
    )
    on conflict (user_id) do nothing;
  end if;
  return new;
end $$;

drop function if exists public.assess_leaderboard(text);
create function public.assess_leaderboard(p_test text)
returns table (rank int, user_id uuid, full_name text, phone text, email text, college text, batch text, roll_no text,
               score int, total int, submitted_at timestamptz, auto_submitted boolean, advances boolean, results_final boolean)
language plpgsql security definer set search_path = '' as $$
begin
  perform public.assess_require_admin();
  perform public.assess_sync();
  return query
  select r.rank, r.user_id, s.full_name, s.phone, s.email, s.college, s.batch, s.roll_no, r.score, r.total, r.submitted_at,
         r.auto_submitted, r.rank <= t.advance_top,
         (t.closes_at is not null and t.closes_at + public.assess_grace() < now())
  from public.assess_ranked(p_test) r
  join public.assess_students s on s.user_id = r.user_id
  join public.assess_tests t on t.id = p_test
  order by r.rank;
end $$;
revoke execute on function public.assess_leaderboard(text) from public, anon;
grant execute on function public.assess_leaderboard(text) to authenticated;

drop function if exists public.assess_admin_students();
create function public.assess_admin_students()
returns table (user_id uuid, full_name text, phone text, email text, college text, batch text, roll_no text,
               created_at timestamptz, admin_created boolean,
               aptitude_assigned boolean, aptitude_score int, technical_assigned boolean, technical_score int)
language plpgsql security definer set search_path = '' as $$
begin
  perform public.assess_require_admin();
  perform public.assess_sync();
  return query
  select s.user_id, s.full_name, s.phone, s.email, s.college, s.batch, s.roll_no, s.created_at, s.created_by is not null,
         exists (select 1 from public.assess_assignments x where x.test_id = 'aptitude' and x.user_id = s.user_id),
         (select a.score from public.assess_attempts a where a.test_id = 'aptitude' and a.user_id = s.user_id),
         exists (select 1 from public.assess_assignments x where x.test_id = 'technical' and x.user_id = s.user_id),
         (select a.score from public.assess_attempts a where a.test_id = 'technical' and a.user_id = s.user_id)
  from public.assess_students s
  where not exists (select 1 from public.handbook_admin_emails e where e.email = s.email)
    and not exists (select 1 from public.handbook_admins h where h.user_id = s.user_id)
  order by s.created_at desc;
end $$;
revoke execute on function public.assess_admin_students() from public, anon;
grant execute on function public.assess_admin_students() to authenticated;

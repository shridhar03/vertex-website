-- Linter fix (fixed search_path) and keep staff accounts out of the admin student list.
create or replace function public.assess_grace() returns interval language sql immutable set search_path = '' as $$ select interval '30 seconds' $$;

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
  where not exists (select 1 from public.handbook_admin_emails e where e.email = s.email)
    and not exists (select 1 from public.handbook_admins h where h.user_id = s.user_id)
  order by s.created_at desc;
end $$;
revoke execute on function public.assess_admin_students() from public, anon;
grant execute on function public.assess_admin_students() to authenticated;

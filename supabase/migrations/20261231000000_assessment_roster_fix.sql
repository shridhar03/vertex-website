-- Fix: Supabase's admin createUser inserts the auth user first and sets app_metadata in a second UPDATE, so the
-- insert trigger never saw college / batch / roll number. Fill them in when app_metadata arrives, and backfill.
create or replace function public.assess_on_user_app_meta()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  update public.assess_students s set
    college = coalesce(s.college, nullif(new.raw_app_meta_data ->> 'college', '')),
    batch = coalesce(s.batch, nullif(new.raw_app_meta_data ->> 'batch', '')),
    roll_no = coalesce(s.roll_no, nullif(new.raw_app_meta_data ->> 'roll_no', '')),
    created_by = coalesce(s.created_by, nullif(new.raw_app_meta_data ->> 'created_by', '')::uuid)
  where s.user_id = new.id and (s.college is null or s.created_by is null);
  return new;
end $$;
revoke execute on function public.assess_on_user_app_meta() from public, anon, authenticated;

create or replace trigger assess_on_user_app_meta after update of raw_app_meta_data on auth.users
  for each row when (new.raw_app_meta_data ? 'college' or new.raw_app_meta_data ? 'created_by')
  execute function public.assess_on_user_app_meta();

update public.assess_students s set
  college = nullif(u.raw_app_meta_data ->> 'college', ''),
  batch = nullif(u.raw_app_meta_data ->> 'batch', ''),
  roll_no = nullif(u.raw_app_meta_data ->> 'roll_no', ''),
  created_by = coalesce(s.created_by, nullif(u.raw_app_meta_data ->> 'created_by', '')::uuid)
from auth.users u
where u.id = s.user_id and s.college is null and u.raw_app_meta_data ? 'college';

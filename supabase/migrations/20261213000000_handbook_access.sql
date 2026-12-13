-- Vertex Handbook: paid access for one year from the day payment is approved.
-- Students sign up with Supabase Auth, then submit an access request with their payment reference (UPI / bank).
-- Staff approve the request; that sets approved_at, and access ends 1 year later.
-- The handbook content lives in handbook_subjects and is readable ONLY with active access (enforced by RLS).

-- Staff who may approve payments. Add rows from the dashboard: insert into handbook_admins (user_id) values ('<uuid>');
create table public.handbook_admins (
  user_id uuid primary key references auth.users (id) on delete cascade
);
alter table public.handbook_admins enable row level security;
revoke all on public.handbook_admins from anon, authenticated;

-- Approvers can also be listed by email: they become admins once they sign up and confirm that email.
create table public.handbook_admin_emails (email text primary key check (email = lower(email)));
alter table public.handbook_admin_emails enable row level security;
revoke all on public.handbook_admin_emails from anon, authenticated;
insert into public.handbook_admin_emails (email) values ('vertextechnologie@gmail.com');

create or replace function public.is_handbook_admin()
returns boolean language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.handbook_admins where user_id = (select auth.uid()))
      or exists (
        select 1 from auth.users u join public.handbook_admin_emails e on e.email = lower(u.email)
        where u.id = (select auth.uid()) and u.email_confirmed_at is not null
      );
$$;

create table public.handbook_access (
  user_id uuid primary key references auth.users (id) on delete cascade,
  full_name text not null check (char_length(full_name) between 2 and 80),
  phone text not null check (phone ~ '^\+?[0-9 ]{10,15}$'),
  course text not null check (course in ('python', 'java', 'handbook-only')),
  payment_reference text not null check (char_length(payment_reference) between 4 and 64),
  status text not null default 'pending' check (status in ('pending', 'approved', 'rejected')),
  approved_at timestamptz,
  expires_at timestamptz generated always as (approved_at + interval '1 year') stored,
  approved_by uuid references auth.users (id),
  note text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
alter table public.handbook_access enable row level security;
revoke all on public.handbook_access from anon, authenticated;
grant select on public.handbook_access to authenticated;
grant insert (user_id, full_name, phone, course, payment_reference) on public.handbook_access to authenticated;
grant update (full_name, phone, course, payment_reference) on public.handbook_access to authenticated;

create policy "read own or admin" on public.handbook_access for select to authenticated
  using (user_id = (select auth.uid()) or (select public.is_handbook_admin()));
create policy "create own request" on public.handbook_access for insert to authenticated
  with check (user_id = (select auth.uid()));
-- Students may fix their details only while the request is not yet approved (status itself is not grantable).
create policy "edit own pending request" on public.handbook_access for update to authenticated
  using (user_id = (select auth.uid()) and status <> 'approved')
  with check (user_id = (select auth.uid()));

-- Editing a rejected request re-opens it for review.
create or replace function public.handbook_access_touch()
returns trigger language plpgsql set search_path = '' as $$
begin
  new.updated_at := now();
  if tg_op = 'UPDATE' and old.status = 'rejected' and new.status = 'rejected'
     and (select auth.uid()) = new.user_id then
    new.status := 'pending';
  end if;
  return new;
end $$;
create trigger handbook_access_touch before update on public.handbook_access
  for each row execute function public.handbook_access_touch();

-- True while the caller has an approved, unexpired subscription.
create or replace function public.has_handbook_access()
returns boolean language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from public.handbook_access
    where user_id = (select auth.uid()) and status = 'approved' and now() < expires_at
  );
$$;

-- Staff action: approve (access starts now, ends in 1 year) or reject a request.
create or replace function public.set_handbook_status(target uuid, new_status text, staff_note text default null)
returns public.handbook_access language plpgsql security definer set search_path = '' as $$
declare r public.handbook_access;
begin
  if not public.is_handbook_admin() then
    raise exception 'not allowed' using errcode = '42501';
  end if;
  if new_status not in ('approved', 'rejected', 'pending') then
    raise exception 'bad status';
  end if;
  update public.handbook_access
     set status = new_status,
         approved_at = case when new_status = 'approved' then now() else null end,
         approved_by = case when new_status = 'approved' then (select auth.uid()) else null end,
         note = coalesce(staff_note, note)
   where user_id = target
  returning * into r;
  if not found then raise exception 'no such request'; end if;
  return r;
end $$;

revoke execute on function public.set_handbook_status(uuid, text, text) from public, anon;
grant execute on function public.set_handbook_status(uuid, text, text) to authenticated;
revoke execute on function public.has_handbook_access() from public, anon;
grant execute on function public.has_handbook_access() to authenticated;
revoke execute on function public.is_handbook_admin() from public, anon;
grant execute on function public.is_handbook_admin() to authenticated;

-- Handbook content: one row per subject. Loaded with scripts/handbook/import.ts (service role).
create table public.handbook_subjects (
  id text primary key,
  name text not null,
  icon text,
  color text,
  category text,
  description text,
  sort int not null default 0,
  data jsonb not null,
  updated_at timestamptz not null default now()
);
alter table public.handbook_subjects enable row level security;
revoke all on public.handbook_subjects from anon, authenticated;
grant select on public.handbook_subjects to authenticated;
create policy "subscribers read" on public.handbook_subjects for select to authenticated
  using ((select public.has_handbook_access()) or (select public.is_handbook_admin()));

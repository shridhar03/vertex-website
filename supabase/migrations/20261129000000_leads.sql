-- Enquiry leads. Written only by the submit-enquiry Edge Function (service role).
create table public.leads (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  phone text not null,
  email text,
  course text not null check (course in ('python', 'java', 'not-sure')),
  preferred_batch text not null,
  source text,
  ip_hash text,
  created_at timestamptz not null default now()
);

create index leads_phone_course_created_idx on public.leads (phone, course, created_at);
create index leads_ip_hash_created_idx on public.leads (ip_hash, created_at);

-- RLS on with deliberately NO policies: anon/authenticated can never read or write; only the service role can.
alter table public.leads enable row level security;
revoke all on public.leads from anon, authenticated;

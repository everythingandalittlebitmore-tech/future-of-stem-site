create table if not exists public.school_configs (
  id text primary key,
  name text not null,
  timezone text not null default 'America/New_York',
  created_at timestamptz not null default now()
);

create table if not exists public.workspaces (
  id uuid primary key default gen_random_uuid(),
  school_id text not null references public.school_configs(id),
  guest_token_hash text not null,
  term_label text not null,
  expires_at timestamptz not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.courses (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  code text not null,
  title text not null,
  instructor text,
  credits numeric not null default 0,
  review_state text not null default 'draft',
  created_at timestamptz not null default now()
);

create table if not exists public.course_meetings (
  id uuid primary key default gen_random_uuid(),
  course_id uuid not null references public.courses(id) on delete cascade,
  days text[] not null default '{}',
  start_time time,
  end_time time,
  location text,
  review_state text not null default 'draft'
);

create table if not exists public.academic_items (
  id uuid primary key default gen_random_uuid(),
  course_id uuid not null references public.courses(id) on delete cascade,
  kind text not null,
  title text not null,
  starts_at timestamptz not null,
  ends_at timestamptz,
  review_state text not null default 'draft'
);

create table if not exists public.review_items (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  course_id uuid references public.courses(id) on delete cascade,
  field text not null,
  title text not null,
  reason text not null,
  severity text not null,
  status text not null default 'open',
  created_at timestamptz not null default now()
);

create table if not exists public.ask_requests (
  id uuid primary key default gen_random_uuid(),
  topic text not null,
  student_status text not null,
  major_or_interest text not null,
  course_code text,
  question text not null,
  contact_name text not null,
  contact_email text not null,
  permission_to_contact boolean not null default false,
  status text not null default 'new',
  created_at timestamptz not null default now()
);

create table if not exists public.admin_users (
  user_id uuid primary key,
  role text not null default 'admin',
  created_at timestamptz not null default now()
);

alter table public.school_configs enable row level security;
alter table public.workspaces enable row level security;
alter table public.courses enable row level security;
alter table public.course_meetings enable row level security;
alter table public.academic_items enable row level security;
alter table public.review_items enable row level security;
alter table public.ask_requests enable row level security;
alter table public.admin_users enable row level security;

create policy "public can read school configs"
on public.school_configs
for select
to anon, authenticated
using (true);

create policy "admins can read ask requests"
on public.ask_requests
for select
to authenticated
using (
  exists (
    select 1 from public.admin_users
    where user_id = (select auth.uid())
  )
);

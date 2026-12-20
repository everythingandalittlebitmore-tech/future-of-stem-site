create table if not exists public.account_workspaces (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  workspace_key text not null,
  school_id text not null,
  term_label text not null,
  timezone text not null default 'America/New_York',
  model jsonb not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (user_id, workspace_key)
);

alter table public.account_workspaces enable row level security;

create policy "students can read their own account workspaces"
on public.account_workspaces
for select
to authenticated
using ((select auth.uid()) = user_id);

create policy "students can create their own account workspaces"
on public.account_workspaces
for insert
to authenticated
with check ((select auth.uid()) = user_id);

create policy "students can update their own account workspaces"
on public.account_workspaces
for update
to authenticated
using ((select auth.uid()) = user_id)
with check ((select auth.uid()) = user_id);

create policy "students can delete their own account workspaces"
on public.account_workspaces
for delete
to authenticated
using ((select auth.uid()) = user_id);

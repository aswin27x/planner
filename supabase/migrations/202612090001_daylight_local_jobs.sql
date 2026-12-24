-- Daylight Local AI job queue
-- Required by daylight-ai.js and daylight-local-agent.ps1.
-- Apply this migration in the linked Supabase project before enabling Local AI.
create table if not exists public.daylight_local_jobs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  prompt text not null check (char_length(prompt) between 1 and 6000),
  context jsonb not null default '{}'::jsonb,
  status text not null default 'pending'
    check (status in ('pending', 'processing', 'completed', 'failed')),
  response text,
  error text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists daylight_local_jobs_user_status_created_idx
  on public.daylight_local_jobs (user_id, status, created_at);

alter table public.daylight_local_jobs enable row level security;

drop policy if exists "Users can read their own local AI jobs" on public.daylight_local_jobs;
create policy "Users can read their own local AI jobs"
  on public.daylight_local_jobs for select to authenticated
  using (auth.uid() = user_id);

drop policy if exists "Users can queue their own local AI jobs" on public.daylight_local_jobs;
create policy "Users can queue their own local AI jobs"
  on public.daylight_local_jobs for insert to authenticated
  with check (auth.uid() = user_id);

drop policy if exists "Users can update their own local AI jobs" on public.daylight_local_jobs;
create policy "Users can update their own local AI jobs"
  on public.daylight_local_jobs for update to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

grant select, insert, update on public.daylight_local_jobs to authenticated;

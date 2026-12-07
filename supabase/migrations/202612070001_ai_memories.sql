-- Daylight AI V1 memory table
-- Run this migration in the Supabase SQL Editor for the Daylight Life OS project.
create table if not exists public.ai_memories (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  content text not null check (char_length(content) between 1 and 2000),
  created_at timestamptz not null default now()
);
alter table public.ai_memories enable row level security;
drop policy if exists "Users can read their own AI memories" on public.ai_memories;
create policy "Users can read their own AI memories"
on public.ai_memories for select to authenticated
using (auth.uid() = user_id);
drop policy if exists "Users can create their own AI memories" on public.ai_memories;
create policy "Users can create their own AI memories"
on public.ai_memories for insert to authenticated
with check (auth.uid() = user_id);
drop policy if exists "Users can delete their own AI memories" on public.ai_memories;
create policy "Users can delete their own AI memories"
on public.ai_memories for delete to authenticated
using (auth.uid() = user_id);

create table public.daylight_ai_conversations (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null default 'New chat' check (char_length(title) between 1 and 120),
  messages jsonb not null default '[]'::jsonb check (jsonb_typeof(messages) = 'array'),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint daylight_ai_conversations_id_user_id_key unique (id, user_id)
);

create index daylight_ai_conversations_user_updated_idx
  on public.daylight_ai_conversations (user_id, updated_at desc);

alter table public.daylight_ai_conversations enable row level security;

create policy "Users can read their own Daylight AI conversations"
  on public.daylight_ai_conversations for select to authenticated
  using ((select auth.uid()) = user_id);

create policy "Users can create their own Daylight AI conversations"
  on public.daylight_ai_conversations for insert to authenticated
  with check ((select auth.uid()) = user_id);

create policy "Users can update their own Daylight AI conversations"
  on public.daylight_ai_conversations for update to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

create policy "Users can delete their own Daylight AI conversations"
  on public.daylight_ai_conversations for delete to authenticated
  using ((select auth.uid()) = user_id);

grant select, insert, update, delete on public.daylight_ai_conversations to authenticated;

do $$
begin
  if exists (select 1 from pg_publication where pubname = 'supabase_realtime')
     and not exists (
       select 1 from pg_publication_tables
       where pubname = 'supabase_realtime'
         and schemaname = 'public'
         and tablename = 'daylight_ai_conversations'
     ) then
    alter publication supabase_realtime add table public.daylight_ai_conversations;
  end if;
end $$;

revoke all privileges on table public.daylight_ai_conversations from anon, authenticated, public;
grant select, insert, update, delete on table public.daylight_ai_conversations to authenticated;

-- Allow the authenticated user's existing RLS-protected delete policy to work.
-- The Daylight AI forget-memory action uses the user's JWT and DELETEs only
-- rows owned by auth.uid(); RLS remains the row-level authorization boundary.
grant delete on public.ai_memories to authenticated;

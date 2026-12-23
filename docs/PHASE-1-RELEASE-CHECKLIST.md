# Daylight Phase 1 release checklist

This checklist separates repository/CI checks from live integration checks. Do not mark the release complete based only on source inspection.

## Verified against the connected Supabase project

- Project is active and healthy.
- `planner_data`, `ai_memories`, `daylight_local_jobs`, and `daylight_ai_conversations` exist.
- Row Level Security is enabled on all four tables.
- Each table has authenticated-user policies scoped to `auth.uid() = user_id`.
- Anonymous role has no SELECT or INSERT privileges on `daylight_local_jobs`.
- Authenticated role has the SELECT, INSERT, and UPDATE privileges required by the Local AI queue.
- The Local AI queue schema already exists in production under an earlier migration. Do not reapply a duplicate table migration.
- The `ai_memories` table has a user-owned DELETE RLS policy; apply the new authenticated DELETE grant migration before enabling the forget-memory action in production.

## Repository and CI checks

- Lint, unit tests, build, and browser regression suite must pass on the exact release commit.
- Browser coverage includes mobile login, tab navigation, offline/reconnect messaging, rejected cloud-sync requests, account cache cleanup, backup export/import, and source-level Edge Function guards.
- Confirm the exact passing workflow SHA matches the proposed release commit.

## Remaining live release gates

1. **Supabase Auth:** enable leaked-password protection in Authentication > Settings > Password Security. This is a dashboard setting and is not changed by repository migrations. Re-run Supabase security checks afterwards.
2. **Edge Function:** deployed `daylight-chat` is currently older than the hardened repository source. Before deployment, verify the exact production and preview Vercel origins against the CORS allowlist. Deploy only the reviewed `supabase/functions/daylight-chat/index.ts` with JWT verification enabled, then test sign-in, AI read, and confirmed write flows in production.
3. **Windows Local AI:** run the PowerShell agent on the target Windows machine with Ollama available; verify authentication, job pickup, response write-back, sign-out, and restart behaviour.
4. **Multi-device sync:** use two authenticated browser sessions for the same test account; verify edits converge and a stale update produces a conflict instead of silently overwriting newer data.
5. **Backup restore:** perform a real export and restore with a disposable test account before relying on backup as a recovery mechanism.

## Security notes

- Never put a Supabase service-role key or provider API key in browser code or repository files.
- Keep Edge Function JWT verification enabled.
- Keep write actions behind explicit user confirmation.
- Do not deploy the Edge Function until the allowlist includes the actual production origin and excludes untrusted preview domains.

## Release decision

Phase 1 is not fully signed off until all remaining live release gates above have evidence. A passing CI run alone is not a production-readiness certification.

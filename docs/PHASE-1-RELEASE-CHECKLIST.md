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
- Browser coverage includes mobile login, tab navigation and view entrance animation, browser Back/Forward tab history, reduced-motion behaviour, offline/reconnect messaging, rejected cloud-sync requests, account cache cleanup, backup export/import test flows, and source-level Edge Function and Local AI worker guards.
- Backup export/import browser coverage is test-environment coverage; it does not replace a real restore using a disposable account.
- Confirm the passing workflow SHA matches the proposed release commit. Latest verified run: Daylight QA #214 passed lint, unit tests, build, and all iPhone-viewport Playwright browser tests on `4fa39cdce07110c5649d6778d283cd645e31b987`: https://github.com/aswin27x/planner/actions/runs/51373445704.
- Daylight AI notebook append now stores actual paragraph breaks (two newline characters) rather than literal `\\n` text; a regression test guards against reintroducing the double-escaped form.

## Remaining live release gates

1. **Supabase Auth:** the connected Supabase organization is currently on the Free plan. Supabase documents leaked-password protection as Pro plan and above, so this setting cannot be enabled on the current plan. If the user chooses to upgrade, enable it in Authentication > Settings > Password Security and rerun the security checks. Do not upgrade or incur a subscription cost without explicit approval.
2. **Edge Function:** deployed `daylight-chat` is version 8 and still uses wildcard CORS, while the hardened branch source uses an origin allowlist, request-size validation, and stricter date validation. Verified Vercel project domains include `daylight-life-os-aswin.vercel.app` and `daylight-life-os-gules.vercel.app`; the production main-branch alias and current branch-preview alias are also covered by the allowlist rules. Deploy only the reviewed `supabase/functions/daylight-chat/index.ts` with JWT verification enabled, then test sign-in, AI read, and confirmed write flows in production.
3. **Windows Local AI:** run the PowerShell agent on the target Windows machine with Ollama available; verify authentication, job pickup, response write-back, sign-out, and restart behaviour.
4. **Multi-device sync:** use two authenticated browser sessions for the same test account; verify edits converge and a stale update produces a conflict instead of silently overwriting newer data.
5. **Backup restore:** perform a real export and restore with a disposable test account before relying on backup as a recovery mechanism.

## Security notes

- Never put a Supabase service-role key or provider API key in browser code or repository files.
- Keep Edge Function JWT verification enabled.
- Keep write actions behind explicit user confirmation.
- Do not deploy the Edge Function until the allowlist includes the actual production origin and excludes untrusted preview domains.
- Latest branch preview deployment is READY on commit `4fa39cdce07110c5649d6778d283cd645e31b987`: https://daylight-life-os-git-fix-daylight-reliabil-ef851c-personal-5748.vercel.app. The project's current production deployment remains on `main`.
- Vercel runtime error inspection over the last hour returned no runtime errors. Detailed runtime logs are not retained for a 24-hour window on the current Hobby plan; the supported short-window query returned no matching preview errors.
- Supabase logs showed no `daylight-chat` Edge Function invocation in the inspected 24-hour window, so production AI request behaviour cannot be inferred from those logs.

## Checklist usability change

- The former Groceries tab is now Checklist. It supports items to buy and general to-do items, with To do / Completed / All filters, add, tick, remove, and clear-completed actions.
- Both the base app renderer and the later Daylight upgrades renderer route the Checklist tab to the same checklist view.
- Existing `dl_groceries` records are preserved and the old `#/groceries` route redirects to Checklist.
- Daylight AI's branch source now describes this data as a checklist rather than a shopping-only list.

## Release decision

Phase 1 is not fully signed off until all remaining live release gates above have evidence. A passing CI run alone is not a production-readiness certification.

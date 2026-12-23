# Daylight Phase 1 release checklist

This checklist separates repository/CI checks from live integration checks. Do not mark the release complete based only on source inspection.

## Verified against the connected Supabase project

- Project is active and healthy; Supabase health checks currently report no health findings.
- `planner_data`, `ai_memories`, `daylight_local_jobs`, and `daylight_ai_conversations` exist.
- Row Level Security is enabled on all four tables.
- Each table has authenticated-user policies scoped to `auth.uid() = user_id`.
- Anonymous role has no SELECT or INSERT privileges on `daylight_local_jobs`.
- Authenticated role has the SELECT, INSERT, and UPDATE privileges required by the Local AI queue.
- The Local AI queue schema already exists in production under an earlier migration. Do not reapply a duplicate table migration.
- The `ai_memories` table has a user-owned DELETE RLS policy, but a fresh read-only production SQL check confirms `authenticated` currently has **no DELETE table privilege** (`false`); `anon` also has no DELETE privilege (`false`). The policy remains scoped to `auth.uid() = user_id`. The branch migration `20261223160000_grant_ai_memories_authenticated_delete.sql` is absent from the connected production migration history. The forget-memory DELETE path therefore remains blocked in production until the exact migration is approved, applied, and re-verified.
- Supabase security checks report leaked-password protection disabled (warning). Performance checks report two unused indexes (`ai_memories_user_id_idx` and `daylight_local_jobs_user_status_created_idx`); live catalog inspection confirms both exist. Do not remove them without confirming expected future use and query patterns.

## Repository and CI checks

- Lint, unit tests, build, and browser regression suite must pass on the exact release commit.
- Browser coverage includes mobile login, tab navigation and view entrance animation, browser Back/Forward tab history, reduced-motion behaviour, offline/reconnect messaging, rejected cloud-sync requests, account cache cleanup, backup export/import test flows, and source-level Edge Function and Local AI worker guards.
- Backup export/import browser coverage is test-environment coverage; it does not replace a real restore using a disposable account.
- Latest exact branch-head QA: Daylight QA #226 passed lint, unit tests, production build, and iPhone-viewport Playwright browser tests on PR head `e6727adf0ce280f01edfde8e2c0eb70be877213b`: https://github.com/aswin27x/planner/actions/runs/51380802105. QA #225 passed on the immediately preceding head `5d54235da5ce5390801a5edcb995c10edda824f2`: https://github.com/aswin27x/planner/actions/runs/51379961803. QA #224 also passed on `c6805b4d280859df83188bfca1d9b19ae1984940`: https://github.com/aswin27x/planner/actions/runs/51378924453.
- Cloud account isolation hardening is included in the passing app commit: local planner cache ownership is tracked, a different account clears the previous account's cache before syncing, cross-tab sign-out invalidates old sync requests, and intentional sign-out is coordinated with pending saves. Regression coverage checks these paths.
- Daylight AI confirmed planner writes remain scoped to the signed-in user and use updated_at compare-and-swap checks; empty saved rows are rejected as conflicts.
- Daylight AI notebook append stores actual paragraph breaks (two newline characters) rather than literal escaped newline text; a regression test guards against reintroducing the double-escaped form.

## Remaining live release gates

1. **Supabase Auth:** the connected Supabase organization is currently on the Free plan. Leaked-password protection is disabled and Supabase documents it as Pro plan and above. If the user chooses to upgrade, enable it in Authentication > Settings > Password Security and rerun security checks. Do not upgrade or incur a subscription cost without explicit approval.
2. **Active Edge Function — daylight-chat:** deployed `daylight-chat` is version 8, has JWT verification enabled, but still uses wildcard CORS and lacks the current branch's request-size validation and stricter date validation. The current branch source has an origin allowlist and a 128 KiB request cap. Verified Vercel project domains include `daylight-life-os-aswin.vercel.app` and `daylight-life-os-gules.vercel.app`; production and preview aliases are covered by branch source allowlist rules. Deploy only the reviewed `supabase/functions/daylight-chat/index.ts` with JWT verification enabled after explicit production approval, then test sign-in, AI read, and confirmed write flows.
3. **Legacy active Edge Function — daylight-jarvis:** production also has an active version 2 function with JWT verification enabled and wildcard CORS. Its deployed source does not include the newer request-body size guard. The current repository app source references `daylight-chat`, not `daylight-jarvis`; the legacy function is not present in the current repository tree. Confirm no older app/client still calls it before deciding whether to harden or retire it. Do not disable or replace it without checking for external callers and explicit production approval.
4. **Windows Local AI:** run the PowerShell agent on the target Windows machine with Ollama available; verify authentication, job pickup, response write-back, sign-out, and restart behaviour.
5. **Multi-device sync:** use two authenticated browser sessions for the same test account; verify edits converge and a stale update produces a conflict instead of silently overwriting newer data.
6. **Backup restore:** perform a real export and restore with a disposable test account before relying on backup as a recovery mechanism.

## Security notes

- Never put a Supabase service-role key or provider API key in browser code or repository files.
- Keep Edge Function JWT verification enabled.
- Keep write actions behind explicit user confirmation.
- Do not deploy the Edge Function until the allowlist includes the actual production origin and excludes untrusted preview domains.
- Vercel project Domains and the current production deployment were inspected. The production deployment aliases are `daylight-life-os-aswin.vercel.app`, `daylight-life-os-gules.vercel.app`, `daylight-life-os-personal-5748.vercel.app`, and `daylight-life-os-git-main-personal-5748.vercel.app`; the branch source allowlist includes these exact origins. A READY preview exists for branch commit `795f847b5a23fa11dca3c2614c5a9aca60df51b5` at https://daylight-life-mi8la4od2-personal-5748.vercel.app (branch alias https://daylight-life-os-git-fix-daylight-reliabil-ef851c-personal-5748.vercel.app). The current PR head `5d54235da5ce5390801a5edcb995c10edda824f2` is a documentation-only commit. QA #225 passed on this exact head, but Vercel's GitHub bot reported that its deployment failed because the Hobby/free deployment quota was exceeded (`api-deployments-free-per-day`, more than 100; retry after 24 hours). The READY preview for `795f847b5a23fa11dca3c2614c5a9aca60df51b5` remains the latest usable branch preview and contains the same application code. It is not an exact-head deployment. Do not upgrade the plan or incur costs just to obtain a docs-only preview.
- The project's current production deployment remains on `main`; no production deployment was performed as part of this work.
- Vercel runtime error inspection over the last hour returned no runtime errors. Detailed runtime logs are not retained for a 24-hour window on the current Hobby plan; the supported short-window query returned no matching preview errors.
- Supabase logs showed no `daylight-chat` Edge Function invocation in the inspected 24-hour window, so production AI request behaviour cannot be inferred from those logs. Available logs do not expose sufficient invocation history to prove that the legacy `daylight-jarvis` function has no external callers.

## Checklist usability change

- The former Groceries tab is now Checklist. It supports items to buy and general to-do items, with To do / Completed / All filters, add, tick, remove, and clear-completed actions.
- Both the base app renderer and the later Daylight upgrades renderer route the Checklist tab to the same checklist view.
- Existing `dl_groceries` records are preserved and the old `#/groceries` route redirects to Checklist.
- Daylight AI's branch source now describes this data as a checklist rather than a shopping-only list.

## Controlled release runbook

- The production-only preflight, AI-memory DELETE migration verification/rollback, Edge Function rollout/rollback, and real integration test sequence are documented in [PHASE-1-CONTROLLED-RELEASE-RUNBOOK.md](./PHASE-1-CONTROLLED-RELEASE-RUNBOOK.md). Production changes remain gated on explicit approval.

## Release decision

Phase 1 is not fully signed off until all remaining live release gates above have evidence. A passing CI run alone is not a production-readiness certification. The exact-head CI run is green. Vercel preview creation is currently blocked by the free-plan daily deployment quota; retry after the 24-hour reset, without upgrading the plan.

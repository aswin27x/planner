# Daylight Phase 1 controlled release runbook

This runbook is for the remaining production-only checks. It intentionally separates read-only verification from changes that require explicit production approval.

## Current known production state

- Supabase project: `ojmybetstbcefmzkxtow`.
- `daylight-chat`: active version 8, JWT verification enabled. Production still has wildcard CORS; the reviewed branch source has an origin allowlist and a 128 KiB request cap.
- `daylight-jarvis`: active version 2, JWT verification enabled. It is not referenced by the current app source. Do not disable it until older external clients have been ruled out.
- A fresh read-only production SQL check confirms `authenticated` has no DELETE table privilege on `public.ai_memories` and `anon` has no DELETE privilege. The existing DELETE RLS policy is present and its ownership predicate remains `auth.uid() = user_id`. The branch migration `supabase/migrations/20261223160000_grant_ai_memories_authenticated_delete.sql` is absent from production migration history. The forget-memory DELETE operation must remain unavailable until the exact migration is approved, applied, and verified.
- Supabase Auth leaked-password protection is disabled on the current Free plan.
- Latest exact-head automated QA: Daylight QA #226 passed lint, unit tests, production build, and iPhone-viewport browser tests on `e6727adf0ce280f01edfde8e2c0eb70be877213b`: https://github.com/aswin27x/planner/actions/runs/51380802105.
- Vercel preview deployment for the documentation-only head was blocked by the Hobby/free daily deployment quota (`api-deployments-free-per-day`, more than 100 deployments); Vercel's bot advised retrying after 24 hours. No paid upgrade was made. The latest READY preview remains the earlier application-code-equivalent commit listed below.
- The verified production deployment aliases are `daylight-life-os-aswin.vercel.app`, `daylight-life-os-gules.vercel.app`, `daylight-life-os-personal-5748.vercel.app`, and `daylight-life-os-git-main-personal-5748.vercel.app`; the current branch allowlist includes these exact origins. The separate `daylight-aswin.vercel.app` project domain is bound to the older `feature/daylight-free-chatbot` branch, not the current production deployment, and is intentionally not treated as a production origin. A READY branch preview exists for commit `795f847b5a23fa11dca3c2614c5a9aca60df51b5` at https://daylight-life-mi8la4od2-personal-5748.vercel.app. The current PR head is a later documentation-only commit and does not yet have a matching exact-SHA deployment.

## Gate A — read-only preflight

1. Confirm the intended Supabase project ref is `ojmybetstbcefmzkxtow`. Do not run commands against another project.
2. Confirm the current function inventory and record deployed versions before any change.
3. Confirm the exact production website origin from the Vercel project Domains page. Do not infer it from a preview URL.
4. Review the CORS allowlist in `supabase/functions/daylight-chat/index.ts`. The exact production origin must be included. Preview patterns must be limited to this Daylight project; do not add a broad `*.vercel.app` rule.
5. Confirm JWT verification remains enabled. Never deploy with JWT verification disabled.
6. Confirm a recent database backup/recovery point is available before applying a database migration.
7. Keep the PR draft and production unchanged until the owner explicitly authorizes the production rollout.

## Gate B — AI-memory DELETE grant

The migration grants DELETE to the `authenticated` role only. The existing DELETE RLS policy must continue to restrict rows to `auth.uid() = user_id`. Do not grant DELETE to `anon` or remove/relax the RLS policy.

After the owner approves the production migration, apply the exact committed migration through the project's reviewed migration process. Do not paste a modified or reconstructed SQL statement.

Verify the resulting privilege and policy with a read-only query:

```sql
select
  has_table_privilege('authenticated', 'public.ai_memories', 'DELETE') as authenticated_can_delete,
  has_table_privilege('anon', 'public.ai_memories', 'DELETE') as anon_can_delete;

select policyname, roles, cmd, qual, with_check
from pg_policies
where schemaname = 'public'
  and tablename = 'ai_memories'
  and cmd = 'DELETE';
```

Expected: `authenticated_can_delete = true`, `anon_can_delete = false`, and the DELETE policy's ownership predicate remains tied to `auth.uid() = user_id`.

If verification fails, stop and investigate; do not enable the forget-memory action. Rollback of the grant alone is:

```sql
revoke delete on public.ai_memories from authenticated;
```

Only use that rollback if the grant was applied and the feature is being held; it makes authenticated memory deletion unavailable again.

## Gate C — daylight-chat Edge Function

Do not deploy until the production origin and allowed preview origins have been checked against the live Vercel Domains configuration and the reviewed source. The current branch source is the candidate; production version 8 is not yet hardened.

When production deployment is explicitly approved:

1. Deploy only the reviewed `daylight-chat` source from the approved release commit.
2. Keep JWT verification enabled. Do not use a deploy option that disables JWT verification.
3. Record the new deployed function version and deployment timestamp.
4. Test from the actual production website:
   - signed-in AI read request succeeds;
   - a request without a valid session is rejected;
   - a normal, user-confirmed planner write succeeds and is scoped to that account;
   - an untrusted Origin does not receive an allow-origin response;
   - an oversized request is rejected;
   - an invalid calendar date is rejected.
5. If any core flow fails, stop further rollout and restore the previous known-good function version using the Supabase dashboard's version history. Re-test sign-in and AI reads after rollback.

Do not retire `daylight-jarvis` as part of this deployment. Its caller history is not established by the available logs.

## Gate D — real-user integration checks

Use a disposable test account and non-sensitive test data.

- **Two-device sync:** sign in to the same test account in two independent browser sessions. Make sequential edits on each device and verify convergence. Then create a stale-write conflict and verify Daylight presents a recovery choice rather than silently overwriting data.
- **Backup restore:** export a backup, record the disposable account's test state, restore the backup, and verify tasks, calendar, habits, checklist, notes, and money entries. Do not use a real personal account for destructive restore testing.
- **Windows Local AI:** when a Windows device is available, verify Ollama startup, agent sign-in, job pickup, latest prompt inclusion, response write-back, expired-session handling, restart recovery, and sign-out. Do not mark this gate complete based on source-level tests alone.

## Gate E — closeout

- Run the full GitHub QA workflow on the exact application release commit.
- Verify the matching Vercel deployment is READY and points to that exact commit. A previous preview or a deployment for a documentation-only commit is not a substitute.
- Re-run Supabase security, performance, and health checks after approved production changes.
- Record the function version, migration version, QA run, deployment URL, and real integration evidence in `docs/PHASE-1-RELEASE-CHECKLIST.md`.
- Keep Phase 1 marked **not production-certified** until every required gate has evidence.

## Explicitly out of scope without separate approval

- Merging PR #9 into `main`.
- Deploying any Edge Function or database migration to production.
- Disabling or replacing `daylight-jarvis`.
- Upgrading Supabase or Vercel plans or incurring paid usage.
- Deleting indexes or changing production data.

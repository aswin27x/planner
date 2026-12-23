# Daylight Phase 2 — AI and personal productivity

## Goal

Make Daylight AI more useful as a planner-aware personal assistant while preserving the Phase 1 reliability and privacy boundaries. Daylight should understand the user's real planner data, offer practical daily guidance, and propose changes without ever silently writing personal data.

## Delivered in this branch

### Provider modes
- **Gemini Cloud** is the default and supports planner-aware chat plus confirmed planner actions.
- **Local Ollama** routes through the existing authenticated, user-owned Supabase local-job queue.
- Provider preference is stored per signed-in account in local storage and defaults to Gemini Cloud.
- Voice input remains available through browser speech recognition; optional spoken replies can be toggled on/off and the preference is stored per account. Voice output is off by default.
- Local mode is clearly marked read-only and requires the Windows local agent. It does not perform planner writes.
- No paid provider, API key, billing plan, or cloud fallback was added.

### Planner-aware intelligence
- Added `get_day_overview` for today's dated tasks, overdue tasks, calendar events, habit completion, and remaining Checklist items.
- Added `get_checklist` as the preferred read tool while retaining `get_groceries` for backwards compatibility.
- Existing task, calendar, habit, manually logged money, latest weight, Notebook, custom rules, and approved-memory readers remain available.
- Money context continues to be clearly limited to manually recorded Daylight entries.

### Confirmed Checklist actions
- AI can propose adding, completing, and removing Checklist items.
- All changes use the existing explicit **Confirm & save** interaction.
- Writes are scoped to the authenticated user's planner row and use `updated_at` compare-and-swap.
- Duplicate additions are rejected; completion/removal require exactly one matching item, preventing accidental changes to ambiguous items.
- No direct or automatic write is performed from a model response.

## Validation

Automated coverage includes:
- Provider selector presence, default provider, local-mode read-only messaging, and per-account preference persistence.
- Daily overview and Checklist tool declarations.
- Checklist duplicate and exact-match safeguards.
- Existing explicit confirmation, AI thought filtering, and thinking-indicator cleanup tests.

The full GitHub QA workflow is required before calling the code complete: lint, unit tests, production build, and iPhone viewport browser tests.

## Acceptance checklist

- [x] QA workflow passed on commit `0e8a2b5059912e5811a7b13dab2c174e4fc03e6f` (QA #244): lint, unit tests, production build, and iPhone viewport browser tests all passed. [Run details](https://github.com/aswin27x/planner/actions/runs/51385370412).
- [ ] Gemini Cloud is selected by default and answers using the signed-in user's planner data.
- [ ] Daily overview correctly distinguishes overdue tasks, today's tasks/events, completed habits, and remaining Checklist items.
- [ ] Adding, completing, and removing Checklist items always shows a confirmation proposal first.
- [ ] Duplicate Checklist additions and ambiguous/missing item matches are rejected without writing.
- [ ] Local Ollama selection persists for the signed-in account and shows its read-only limitation.
- [ ] Optional voice replies are off by default, can be enabled/disabled, and persist per account.
- [ ] Local Ollama completes a real request with the Windows agent running.
- [ ] Exact-head Vercel preview is READY and tested on phone and desktop.

## Remaining real-device / rollout gates

- Local Ollama requires a real Windows laptop with the local agent running; this environment cannot certify that device workflow.
- A fresh Vercel preview must match the exact Phase 2 commit before user acceptance. The free-plan daily deployment quota previously blocked new previews; do not upgrade or incur paid costs.
- Production Supabase Edge Function deployment, database changes, production app deployment, and merge remain out of scope until explicitly authorized.
- Test the preview on phone and desktop before Phase 2 is signed off.

## Rollback

The Phase 2 implementation is isolated on `feat/daylight-phase-2-ai` and a draft PR. It can be abandoned without changing the Phase 1 branch or production. Gemini Cloud remains the default path; Local Ollama can be left unused by keeping Gemini selected.
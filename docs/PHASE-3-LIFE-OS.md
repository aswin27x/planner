# Phase 3 — Complete Life OS

## Scope
Phase 3 strengthens the existing personal planner without replacing its visual identity or changing production data.

## Dashboard and weekly planning
- Adds a weekly pulse to Today with completed scheduled tasks, seven-day habit consistency, overdue tasks, and weekly scheduled-task completion.
- Adds a weekly plan health summary with scheduled/open/completed tasks and outstanding high-priority items.
- Uses the existing Asia/Kolkata date keys and completion records.

## Habits and self-care
- Adds a seven-day consistency view using the existing habit completion history.
- Does not infer or backfill unrecorded habit completions.

## Fitness and wellbeing
- Adds a manual weight history and trend view while retaining the current latest-weight value for compatibility.
- Adds an optional manual movement log (activity type, date, minutes, note) and seven-day activity summary.
- Adds dl_weight_history and dl_fitness_sessions to the planner's account-scoped cloud snapshot. The keys are included in the existing account cleanup path.
- No health-device data is accessed and no medical conclusions are generated.

## Money Manager
- Adds a monthly report comparing recorded income, expenses and net with the previous calendar month.
- Adds average daily recorded spending and the largest expense category.
- Adds a CSV export of the selected month's recorded transactions.
- Transfers are excluded from income and expense totals. The report describes manually recorded Daylight entries only; it is not bank reconciliation or business accounting.

## Privacy and data handling
- New fitness and weight records remain in the same private planner snapshot and are scoped to the signed-in account.
- No database schema changes or Supabase migrations are required.
- No paid APIs, new providers, or third-party data connections are introduced.
- Destructive history deletion requires explicit confirmation.

## Verification
- npm run lint
- npm test
- npm run build
- npm run test:e2e
- Preview testing remains required before release. No merge or production deployment is part of Phase 3 development.

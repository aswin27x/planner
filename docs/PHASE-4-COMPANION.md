# Phase 4 — Daylight Companion

## Experience
- Adds an immersive companion mode to the existing Daylight AI chat, entered with **Meet companion** and exited with **Exit companion** or Escape.
- Uses a custom anime-inspired illustrated character with gentle idle movement and blink animation. The companion stage responds to chat status (ready, listening, thinking, speaking).
- Provides conversation starters for daily planning, progress reflection, talking things through, and resetting focus.
- Uses a responsive two-column layout on desktop and a compact character header above chat on mobile.
- Respects reduced-motion preferences and retains keyboard-accessible buttons and the existing chat composer.

## Existing AI capabilities reused
- Reuses the existing authenticated Daylight AI service, conversation history, account-scoped memory workflow, Gemini / optional local read-only provider selection, and browser speech input/output.
- Planner actions remain proposals until the user explicitly confirms them. Companion mode does not bypass the existing confirmation flow.
- No new database tables, migrations, external APIs, paid services, or third-party account connections are introduced.

## Boundaries and next iteration
- The character is a lightweight inline vector illustration with CSS expressions, not a rendered 3D avatar or live video character.
- Voice playback uses browser speech synthesis; voice availability and voice quality vary by device and browser.
- Real-time lip-sync, custom voice cloning, richer character animation, and additional companion personality/memory tuning are future enhancements and are not claimed as complete in this phase.
- The existing floating orb remains the entry point to the chat. Companion mode is an immersive experience within the same authenticated conversation, not a separate account or data store.

## Verification
- npm run lint
- npm test
- npm run build
- npm run test:e2e (including responsive companion entry/exit coverage)

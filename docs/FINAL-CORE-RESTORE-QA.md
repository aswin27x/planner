# Daylight core-only restore and responsive QA

## Product scope

- Removed the 3D avatar/model, the 2D anime character mode, character-only voice controls, renderer scripts, model assets, and Three.js import map.
- Kept the Daylight AI assistant orb, chat history, provider controls, voice input/output, planner context, and confirmation safeguards.
- Kept the complete planner workspace: Today, Week, Work, Calendar, Checklist, Self-care, Fitness, Notebook, Notes, Money, and Rules.

## Responsive coverage

The Playwright layout test checks all 11 planner tabs at 320, 360, 390, 430, 768, 1024, 1280, and 1440 CSS-pixel viewport widths: 88 tab/viewport combinations. It checks document/body horizontal overflow, app-shell bounds, and workspace bounds. A separate browser test verifies no character/model scripts, import map, model requests, or avatar UI remain while the core AI chat still opens.

## Validation

- `npm run lint`: passed (11 JavaScript files and 2 inline scripts).
- `npm run build`: passed (core assets and runtime script checks).
- `npm test`: 21 passed, 0 failed.
- Full Playwright suite: 50 passed, 0 failed (including 88 responsive layout combinations and core-only assistant verification).
- `npm install` audit: 0 vulnerabilities reported.

All browser tests were run against the final working tree on a dedicated local server port, not a previously running checkout.

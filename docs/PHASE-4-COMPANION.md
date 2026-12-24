# Phase 4 — Daylight Companion

## Companion experience
- Adds an immersive anime-inspired companion mode inside the existing authenticated Daylight AI conversation.
- The character has subtle idle motion, blinking, listening/thinking/speaking states, and distinct curious, empathetic, happy and celebratory expressions.
- Companion copy reacts to the latest assistant response without pretending to read emotions or diagnose the user.
- Provides conversation starters for daily planning, progress review, talking something through and resetting focus.
- Keeps the existing conversation history, provider selector, composer and confirmation flow.

## Voice interaction
- Reuses browser speech recognition for English (India) voice input; the transcript is placed in the composer for review before sending.
- Adds a companion shortcut to voice input, a voice-reply toggle and a device-voice selector.
- Voice selection is stored locally per signed-in account and used for browser speech synthesis.
- Browser voice availability and voice quality vary by operating system and browser. No voice cloning, paid TTS service or external audio upload is introduced.

## Planner awareness and privacy
- Gemini receives a compact planner summary: current India date, open and overdue tasks, due-today tasks, upcoming events, habit counts, pending checklist items, monthly income/expense totals and top expense categories.
- The cloud summary does not include notebook text or the weight log. The companion explains what summary fields are shared when Gemini is selected.
- Explicitly saved account-scoped memories remain available through the existing memory system.
- The local Ollama read-only path continues to receive its existing local planner snapshot.
- The companion cannot write planner data directly. Any supported planner change remains subject to the existing explicit confirmation flow.

## Personality boundaries
- Daylight should be warm, natural, calm, practical and emotionally considerate, with light playfulness when appropriate.
- It should listen before offering fixes, avoid exaggerated praise or dependency language, and never imply it is human or conscious.
- It must not invent planner facts. The supplied context is a summary, not the complete planner.

## Limitations and next steps
- The character is a lightweight inline SVG/CSS illustration, not a 3D avatar or live video character.
- Facial reactions are rule-based presentation cues, not facial/emotion recognition.
- Speech is browser-native, not real-time streaming voice or lip-synced speech.
- Richer custom animation, real-time audio conversation and custom voice services would require a separately reviewed architecture and any applicable provider costs.

## Verification
- `npm run lint`
- `npm test`
- `npm run build`
- `npm run test:e2e` — companion responsive layout, voice controls, reaction states and compact planner-context coverage.

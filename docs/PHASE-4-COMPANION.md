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
- The authenticated Supabase Edge Function reads the signed-in user's planner row under the user's access token and RLS; no service-role key is used.
- Gemini receives results from the read-only tools needed for the question, rather than an extra full planner snapshot from the browser. The available tools cover daily and weekly overviews, tasks, date-range calendar, habits, logged money, Checklist, saved weight history, manually logged movement sessions, and notes/rules.
- Adds an integrated weekly overview that combines scheduled/completed/overdue tasks, calendar events, habit consistency from daily check-ins, and remaining Checklist items. Date ranges are bounded to 31 days.
- Notebook and latest-weight details are retrieved only through their relevant read tools when the user asks about them. The companion explains that relevant planner-tool results are shared with Gemini.
- Explicitly saved account-scoped memories remain available through the existing memory system.
- The fitness read tool now includes dated weight logs and manually entered movement sessions; Daylight does not imply these are automatic device measurements. The local Ollama read-only path continues to receive its existing local planner snapshot.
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
- `npm run lint` — passed.
- `npm test` — passed, including weekly overview date-range, task-history and habit-consistency tests.
- `npm run build` — passed.
- `npm run test:e2e` — 50 passed (33.1 seconds), including responsive companion layout, voice controls, reaction states and the cloud-chat privacy boundary.

GitHub Actions: https://github.com/aswin27x/planner/actions/runs/51520278104


## Optional VRoid 3D viewer (integration pass)
- Added `daylight-companion-3d.js`, a lazy-loaded Three.js + `@pixiv/three-vrm` viewer that can display the VRM 0 avatar inside the existing companion stage.
- The viewer is opt-in via **Load 3D Aira**; the existing lightweight 2D companion remains the default and fallback.
- Expected model path: `public/models/Aira-Live-VRM0.vrm (served by Vercel at /models/Aira-Live-VRM0.vrm)`. A README in that directory documents the exact filename and why the licensed binary is not checked into Git.
- The viewer loads its rendering libraries only when the user requests 3D. It uses a low-power WebGL renderer and caps device pixel ratio.
- The actual VRM binary is not present in the repository attachment set yet. Until it is copied to the documented path, the 3D control reports that the model is missing and the 2D companion remains fully usable.
- This pass does not claim webcam tracking, microphone lip-sync, or custom animation clips; those remain separate local-device/model validation steps.

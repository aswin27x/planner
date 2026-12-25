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
- `npm run test:e2e` — 51 passed (35.2 seconds), including responsive companion layout, voice controls, reaction states, the VRM static asset and mobile 3D layout.

GitHub Actions: https://github.com/aswin27x/planner/actions/runs/51821162180


## Aira VRM 3D companion
- The user's VRM 0 model is committed at `public/models/Aira-Live-VRM0.vrm` (16.84 MB) and is served by Vercel at `/public/models/Aira-Live-VRM0.vrm`.
- `daylight-companion-3d.js` lazy-loads Three.js, GLTFLoader and `@pixiv/three-vrm` only when the user selects **Load 3D Aira**. The 2D character remains the default and fallback on devices without WebGL.
- Camera framing is calculated from the loaded avatar's actual world-space bounding box and the current viewport aspect ratio, rather than a fixed camera distance. This corrects the previous legs-only crop and fits the full character on desktop and mobile.
- The avatar supports drag-to-turn, wheel-to-zoom and reset-view controls. Rendering pauses when the companion is closed or the document is hidden.
- The VRM humanoid head/neck/spine and supported expression channels respond to the existing companion's listening, thinking, speaking, curious, empathetic, happy and celebrating states. Speech mouth motion is a lightweight visual approximation driven by the speaking state; it is not phoneme-level audio lip-sync.
- The renderer follows the lifecycle/state-channel separation used by OpenUltron Sentinel, without copying its character or connecting its computer-control permissions to Daylight.
- Webcam tracking and real-device browser QA still require a visual check on the deployed preview; no camera/microphone permission is requested by this viewer.

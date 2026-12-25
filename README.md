# Daylight Life OS

A personal planner with private Supabase authentication and cloud sync.

## Daylight AI

Daylight AI is a floating assistant available throughout the planner. The current chat UI uses the authenticated Supabase Edge Function `daylight-chat`, backed by Gemini. It does not silently switch to a paid provider.

### Required environment variables

- `SUPABASE_URL`: existing Supabase project URL.
- `SUPABASE_ANON_KEY`: existing Supabase publishable/anon key.
- `GEMINI_API_KEY`: secret API key created in Google AI Studio.
- Optional `GEMINI_MODEL`: defaults to `gemini-2.5-flash`; set only to a model available to the key and account.

Configure secrets in the appropriate Supabase/Vercel environment. Never commit API keys, service-role keys, passwords or database credentials. Gemini free-tier availability, rate limits, model availability and data-use terms can change; check the current terms and quota before use.

### Chat behaviour and privacy

- The assistant opens from the floating character; there is no separate AI navigation tab.
- The chat panel keeps its simple composer and voice-input control. Provider selection and destructive clear-history controls are intentionally not exposed in the chat UI.
- Conversation history is stored locally in the signed-in browser (last 30 messages). It is not cross-device and clearing browser storage can remove it.
- Per-user AI memories are stored separately in `ai_memories` with Row Level Security. Daylight may propose saving a durable preference, routine, or goal, but it is written only after you review and confirm the exact memory. You can ask Daylight to forget a specific saved memory; deletion also requires confirmation. Existing memory rows are not automatically rewritten or inferred. Avoid storing credentials, account numbers, health diagnoses, or temporary details.
- The backend authenticates the Supabase user before processing and sends bounded planner context with the request.
- The assistant can read the planner context and may propose supported changes such as adding a Notebook note, creating a calendar event, adding/completing/editing a task. A proposed change is not saved until the user explicitly confirms it in the chat.
- Voice input uses browser speech recognition when supported. Speech recognition availability and permissions depend on the browser/device.

### Local Ollama experiment

The repository retains an experimental Windows local-agent worker (`daylight-local-agent.ps1`) and its Supabase job-queue integration. It is not currently exposed as a selectable engine in the Daylight chat UI. Do not run the worker or expose Ollama on a network unless you intentionally configure and understand that local setup. If reintroduced, keep it opt-in and restricted to the exact trusted browser origin.

## Daylight Companion

Daylight includes an immersive anime-inspired companion mode inside its authenticated AI chat, with responsive expression states, device voice selection, browser speech input/output, and server-side planner read tools. A weekly overview combines task progress, calendar events, habit consistency and remaining Checklist items. Planner changes remain behind explicit confirmation. Companion mode can load a user-selected VRM avatar and animate it with idle, blink, mood and speech-boundary-driven mouth motion. The selected model stays in that browser's IndexedDB, keyed to its signed-in account; it is not uploaded to Daylight or included in this public repository. Three.js and three-vrm load from jsDelivr when Companion mode opens. The illustrated companion remains as a fallback if WebGL, the CDN or local avatar storage is unavailable. Speech mouth motion follows browser speech boundary events when provided, with a light text-timing fallback; it is not audio waveform or phoneme-level lip sync. See `docs/PHASE-4-COMPANION.md` for privacy details and limitations.

## Development checks

- `npm run lint`
- `npm test`
- `npm run build`
- `npm run test:e2e`

Never commit secrets or production user data.

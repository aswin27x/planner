# Daylight Life OS

A personal planner with private Supabase authentication and cloud sync.

## Daylight AI — free-cloud preview

Daylight AI is a floating chat assistant available throughout the planner. The AI backend is configured for the Gemini API only. It does not use OpenAI, does not fall back to a paid provider, and does not perform planner mutations.

### Required preview environment variables

- `SUPABASE_URL`: existing Supabase project URL.
- `SUPABASE_ANON_KEY`: existing Supabase publishable/anon key.
- `GEMINI_API_KEY`: secret API key created in Google AI Studio.
- Optional `GEMINI_MODEL`: defaults to `gemini-2.5-flash`; set only to a model currently available to the key and free tier.

Configure these variables for the development Preview branch only. Do not add an OpenAI API key or configure billing for this feature. A free-tier quota can be exhausted; the app will show a clear quota message and will not automatically switch providers.

Google free-tier availability, rate limits, model availability and data-use terms can change. Check the current terms and quota in Google AI Studio before use. Do not send highly sensitive information to any free-tier AI provider unless its current data handling terms are acceptable to you.

### Chat behaviour

- Floating chat button; no separate Daylight AI navigation tab.
- Conversation history is stored locally in the signed-in browser (last 30 messages). It is not yet cross-device.
- Explicit saved memories remain in the private `ai_memories` table.
- The backend authenticates the Supabase user before processing.
- Planner context is bounded and sent only with the chat request.
- Voice input uses browser speech recognition when supported.
- The assistant cannot change planner data in this version.

### Existing memory migration

The migration `supabase/migrations/202612070001_ai_memories.sql` creates the private, per-user memory table with Row Level Security. It must already be applied to the Supabase project.

Never commit API keys, service-role keys, passwords or database credentials.

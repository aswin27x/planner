# Daylight Life OS

A personal planner with private Supabase authentication and cloud sync.

## Daylight AI V1 setup

The AI feature is added as a progressive enhancement; existing planner sections remain in place.

### 1. Apply the database migration

In the Supabase SQL Editor, run `supabase/migrations/202612070001_ai_memories.sql`. This creates the private, per-user memory table with Row Level Security.

### 2. Configure Vercel environment variables

In Vercel → Project → Settings → Environment Variables, add:

- `OPENAI_API_KEY`: your OpenAI API key (secret; never put it in GitHub).
- `SUPABASE_URL`: your existing Supabase project URL.
- `SUPABASE_ANON_KEY`: your existing Supabase publishable/anon key.
- Optional `OPENAI_MODEL`: defaults to `gpt-4.1-mini`.

Add variables for Preview and Production as appropriate, then redeploy the feature branch preview. AI API usage may incur charges.

### 3. Test the Vercel preview

Sign in, open Daylight AI, send a message, save a memory, refresh, and confirm the memory remains. Test with a second account to verify memories are isolated.

### Current V1 limits

- Chat and explicitly saved memory are implemented.
- Voice input uses browser speech recognition where supported.
- Spoken AI replies and planner-changing actions are not implemented yet.
- The assistant can read a bounded snapshot of planner context but cannot modify planner records.
- Merge into `main` only after reviewing and testing the preview.

Never commit API secrets, service-role keys, passwords, or database credentials.

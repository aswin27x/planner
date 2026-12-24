# Daylight Local AI Agent (Windows)

This lets your laptop run the local Qwen model while Daylight on your phone or another computer sends messages through your private Supabase queue.

## Requirements
- Windows PowerShell 5.1 (included with Windows 11)
- Ollama installed and running
- Model already downloaded: `ollama pull qwen2.5:1.5b`
- A Daylight account (use the same account as the website)


## Supabase setup (required once)

Before enabling Local AI, apply the migration
`supabase/migrations/202612090001_daylight_local_jobs.sql` to the same Supabase project used by Daylight:

1. Open the Supabase Dashboard and select the Daylight project.
2. Open **SQL Editor** and create a new query.
3. Paste the complete migration file contents and run it.
4. Confirm that `public.daylight_local_jobs` exists and that Row Level Security is enabled.

The migration creates the queue table, a lookup index, and per-user SELECT/INSERT/UPDATE policies. It does not use or expose a service-role key. Do not run it against a different Supabase project.

## Start
1. Download `daylight-local-agent.ps1` from the same release branch as the Daylight version you are testing.
2. Open PowerShell in the downloaded file's folder.
3. If Windows blocks the script, run this only in that PowerShell window:
   `Set-ExecutionPolicy -Scope Process -ExecutionPolicy Bypass`
4. Start it:
   `./daylight-local-agent.ps1`
5. Enter your Daylight email and password in the PowerShell prompt. The script does not write the password to disk.
6. Leave that PowerShell window open. Your phone and laptop can now submit Local AI messages to the laptop.

Stop the agent with Ctrl+C. It only uses the local Ollama model; no paid AI API or paid fallback is used.

## Privacy and limits
- The worker signs in as your Daylight user and can read/update only that user's `daylight_local_jobs` rows under RLS.
- The Supabase publishable key in the script is a public client key, not a service-role key.
- Planner context and recent chat turns are sent to your own laptop through the authenticated queue.
- Local AI is read-only. It cannot write planner changes.
- The laptop must be awake, online, and running Ollama plus this agent. If it is off or asleep, Local AI requests wait and then time out.
- Your Daylight planner data itself continues to sync through Supabase. The Local AI worker does not replace cloud sync.
- Chat transcript history remains stored separately in each browser for now; planner data is shared across devices.

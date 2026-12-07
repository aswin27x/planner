// Vercel serverless function: Daylight AI chat
// Required environment variables: OPENAI_API_KEY, SUPABASE_URL, SUPABASE_ANON_KEY
export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });
  const token = (req.headers.authorization || '').replace(/^Bearer\s+/i, '');
  if (!token) return res.status(401).json({ error: 'Sign in required' });
  const { OPENAI_API_KEY, SUPABASE_URL, SUPABASE_ANON_KEY } = process.env;
  if (!OPENAI_API_KEY || !SUPABASE_URL || !SUPABASE_ANON_KEY) {
    return res.status(503).json({ error: 'AI service is not configured yet. Add the required Vercel environment variables.' });
  }
  try {
    const auth = await fetch(SUPABASE_URL + '/auth/v1/user', {
      headers: { apikey: SUPABASE_ANON_KEY, Authorization: 'Bearer ' + token }
    });
    if (!auth.ok) return res.status(401).json({ error: 'Your session is invalid. Please sign in again.' });
    const user = await auth.json();
    const body = req.body || {};
    const message = typeof body.message === 'string' ? body.message.trim().slice(0, 8000) : '';
    if (!message) return res.status(400).json({ error: 'Message is required.' });
    const memoriesResponse = await fetch(SUPABASE_URL + '/rest/v1/ai_memories?select=content&user_id=eq.' + encodeURIComponent(user.id) + '&order=created_at.desc&limit=30', {
      headers: { apikey: SUPABASE_ANON_KEY, Authorization: 'Bearer ' + token }
    });
    const memories = memoriesResponse.ok ? await memoriesResponse.json() : [];
    const context = body.context && typeof body.context === 'object' ? JSON.stringify(body.context).slice(0, 12000) : '{}';
    const system = 'You are Daylight, a friendly, intelligent JARVIS-like personal assistant inside Daylight Life OS. Be warm, clear, honest and practical. Use the user-provided planner context and explicitly saved memories when relevant. Never claim to have changed data or completed an action. You may suggest actions, but this V1 cannot execute planner changes. Ask before any action that would change user data. Only treat a memory as persistent if it appears in the saved memories list. Saved memories: ' + JSON.stringify(memories) + '. Current planner context: ' + context;
    const ai = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: { Authorization: 'Bearer ' + OPENAI_API_KEY, 'Content-Type': 'application/json' },
      body: JSON.stringify({ model: process.env.OPENAI_MODEL || 'gpt-4.1-mini', messages: [{ role: 'system', content: system }, { role: 'user', content: message }], temperature: 0.7 })
    });
    const result = await ai.json();
    if (!ai.ok) return res.status(502).json({ error: result.error?.message || 'AI provider request failed.' });
    return res.status(200).json({ reply: result.choices?.[0]?.message?.content || 'I could not generate a response.' });
  } catch (error) {
    return res.status(500).json({ error: 'Daylight AI encountered a server error.' });
  }
}
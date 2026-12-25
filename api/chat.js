// Daylight AI chat — Gemini free-tier only. No paid-provider fallback.
export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });
  const token = (req.headers.authorization || '').replace(/^Bearer\\s+/i, '');
  if (!token) return res.status(401).json({ error: 'Sign in required.' });

  const { SUPABASE_URL, SUPABASE_ANON_KEY, GEMINI_API_KEY } = process.env;
  if (!SUPABASE_URL || !SUPABASE_ANON_KEY || !GEMINI_API_KEY) {
    return res.status(503).json({ error: 'Daylight free AI is not configured yet. A Gemini API key is required.' });
  }

  try {
    const auth = await fetch(SUPABASE_URL + '/auth/v1/user', {
      headers: { apikey: SUPABASE_ANON_KEY, Authorization: 'Bearer ' + token }
    });
    if (!auth.ok) return res.status(401).json({ error: 'Your session is invalid. Please sign in again.' });
    const user = await auth.json();
    const body = req.body || {};
    const message = typeof body.message === 'string' ? body.message.trim().slice(0, 6000) : '';
    if (!message) return res.status(400).json({ error: 'Message is required.' });

    const memoriesResponse = await fetch(SUPABASE_URL + '/rest/v1/ai_memories?select=content&user_id=eq.' + encodeURIComponent(user.id) + '&order=created_at.desc&limit=20', {
      headers: { apikey: SUPABASE_ANON_KEY, Authorization: 'Bearer ' + token }
    });
    const memories = memoriesResponse.ok ? await memoriesResponse.json() : [];
    const context = body.context && typeof body.context === 'object' ? JSON.stringify(body.context).slice(0, 9000) : '{}';
    const system = 'You are Daylight, a thoughtful personal assistant inside Daylight Life OS. Speak naturally: warm, calm, clear, emotionally considerate, and gently playful when it fits. Avoid robotic templates, exaggerated praise, clinginess, possessiveness, or implying you are human or conscious. Listen first when the user is upset; do not rush to fix feelings. For planning, be practical and specific, and help choose a realistic next step rather than overwhelming the user. Use only the supplied planner snapshot and explicitly saved memories. The snapshot is a limited summary, not the entire planner: never imply you inspected details that are not present. When useful, mention relevant due-today or overdue tasks, upcoming events, habits, checklist items, or monthly money totals. Treat missing or empty data as unknown, not as proof that nothing exists. Ask one focused clarification when required. Never claim to have changed planner data or completed an action. In this chat, changes must remain suggestions unless a separately implemented confirmation flow is provided. Do not invent personal facts, dates, amounts, or completed work. Saved memories: ' + JSON.stringify(memories) + '. Current planner context (Asia/Kolkata): ' + context;

    const model = process.env.GEMINI_MODEL || 'gemini-2.5-flash';
    const contents = Array.isArray(body.history) ? body.history.slice(-12).filter(m => m && ['user','assistant'].includes(m.role) && typeof m.content === 'string').map(m => ({ role: m.role === 'assistant' ? 'model' : 'user', parts: [{ text: m.content.slice(0, 6000) }] })) : [{ role: 'user', parts: [{ text: message }] }];
    if (!contents.length || contents[contents.length - 1].role !== 'user') contents.push({ role: 'user', parts: [{ text: message }] });

    const url = 'https://generativelanguage.googleapis.com/v1beta/models/' + encodeURIComponent(model) + ':generateContent?key=' + encodeURIComponent(GEMINI_API_KEY);
    const ai = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: system }] },
        contents,
        generationConfig: { temperature: 0.7, maxOutputTokens: 900 }
      })
    });
    const result = await ai.json();
    if (!ai.ok) {
      const status = ai.status;
      if (status === 429 || result.error?.status === 'RESOURCE_EXHAUSTED') return res.status(429).json({ error: 'The free Gemini quota is currently exhausted. Daylight will not switch to a paid provider. Please try again after the quota resets.' });
      if (status === 403) return res.status(403).json({ error: 'Gemini rejected this API key or access is not enabled. Check the key and free-tier eligibility in Google AI Studio.' });
      return res.status(502).json({ error: 'Gemini could not complete the request. Please try again later.' });
    }
    const reply = (result.candidates?.[0]?.content?.parts || []).map(p => p.text || '').join('').trim();
    return res.status(200).json({ reply: reply || 'I could not generate a response this time.' });
  } catch (error) {
    return res.status(500).json({ error: 'Daylight encountered a server error. Please try again.' });
  }
}
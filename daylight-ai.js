/* Daylight AI V1 — progressive enhancement for the existing Life OS */
(function(){
  const style = document.createElement('style');
  style.textContent = `
  .ai-wrap{display:grid;grid-template-columns:minmax(0,1fr) 260px;gap:14px}
  .ai-chat{min-height:62vh;display:flex;flex-direction:column}
  .ai-head{display:flex;justify-content:space-between;align-items:center;margin-bottom:12px}
  .ai-orb{width:42px;height:42px;border-radius:50%;background:radial-gradient(circle at 35% 30%,#fff0cf,#c79b72 45%,#39352f 78%);box-shadow:0 0 28px #c79b7240}
  .ai-messages{flex:1;min-height:280px;max-height:52vh;overflow:auto;display:flex;flex-direction:column;gap:10px;padding:8px 2px}
  .ai-msg{max-width:88%;padding:11px 13px;border-radius:14px;background:#f3f0e9;font-size:13px;white-space:pre-wrap;overflow-wrap:anywhere}
  .ai-msg.user{align-self:flex-end;background:#292923;color:white}
  .ai-compose{display:flex;gap:8px;margin-top:12px}.ai-compose textarea{flex:1;resize:vertical;min-height:44px;max-height:120px}
  .ai-side p{font-size:12px;color:var(--muted);line-height:1.6}.ai-status{font-size:11px;color:var(--muted);margin-top:8px}
  .ai-memory{display:flex;gap:7px;margin-top:8px}.ai-memory input{flex:1;min-width:0}
  @media(max-width:760px){.ai-wrap{grid-template-columns:1fr}.ai-side{order:2}.ai-chat{min-height:65vh}.ai-messages{max-height:55vh}}
  `;
  document.head.appendChild(style);
  const baseRender = window.render;
  tabs.push('Daylight AI');
  window.render = function(){
    if(active !== 'Daylight AI'){ return baseRender(); }
    document.getElementById('view').innerHTML = `
      <h2 class="sectiontitle">Daylight AI</h2>
      <p class="sectiondesc">Your thoughtful personal assistant. Ask, plan, reflect and learn.</p>
      <div class="ai-wrap">
        <section class="card ai-chat">
          <div class="ai-head"><div style="display:flex;align-items:center;gap:11px"><div class="ai-orb"></div><div><h3 style="margin:0;font:500 19px Georgia,serif">Daylight</h3><span class="tiny">Friendly · thoughtful · here to help</span></div></div><span class="pill">AI assistant</span></div>
          <div id="aiMessages" class="ai-messages"><div class="ai-msg">Hello! I'm Daylight. I can help you think through decisions, organise your day and understand your planner. What would you like to work on?</div></div>
          <div class="ai-compose"><textarea id="aiInput" class="field" placeholder="Message Daylight…" rows="2"></textarea><button id="aiSend" class="primary">Send</button></div>
          <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:9px"><button id="aiMic" class="secondary">🎙 Speak</button><button id="aiStop" class="secondary">Stop voice</button></div>
          <div id="aiStatus" class="ai-status">Ready · Your messages are sent securely to the configured AI service.</div>
        </section>
        <aside class="card ai-side">
          <h3>Saved memory</h3><p>Daylight only saves a memory when you explicitly ask: “Remember that…”</p>
          <div class="ai-memory"><input id="aiMemoryInput" class="field" placeholder="Something to remember"><button id="aiRemember" class="primary">Save</button></div>
          <div id="aiMemoryList" style="margin-top:12px"></div>
          <hr style="border:0;border-top:1px solid var(--line);margin:16px 0">
          <h3>How I work</h3><p>I suggest first and ask before changing your planner. I won't claim to have completed an action unless it has actually succeeded.</p>
          <p class="tiny">Voice uses browser speech support when available. Chat requires the server setup described in the project README.</p>
        </aside>
      </div>`;
    setupAI();
  };
  function addMessage(text,who){const box=document.getElementById('aiMessages');const el=document.createElement('div');el.className='ai-msg '+who;el.textContent=text;box.appendChild(el);box.scrollTop=box.scrollHeight;return el;}
  function status(s){const e=document.getElementById('aiStatus');if(e)e.textContent=s;}
  function plannerContext(){return {tasks:typeof tasks!=='undefined'?tasks:[],habits:typeof habits!=='undefined'?habits:[],events:typeof events!=='undefined'?events:[],weight:typeof weight!=='undefined'?weight:null,activeSection:typeof active!=='undefined'?active:'Today'};}
  async function setupAI(){
    const input=document.getElementById('aiInput'),send=document.getElementById('aiSend');
    send.onclick=sendMessage;input.onkeydown=e=>{if(e.key==='Enter'&&!e.shiftKey){e.preventDefault();sendMessage();}};
    document.getElementById('aiRemember').onclick=saveMemory;
    document.getElementById('aiMic').onclick=startVoice;
    document.getElementById('aiStop').onclick=()=>{if(window.speechSynthesis) speechSynthesis.cancel();};
    await loadMemories();
  }
  async function sendMessage(){
    const input=document.getElementById('aiInput'),text=input.value.trim();if(!text)return;
    input.value='';addMessage(text,'user');const waiting=addMessage('Thinking…','');status('Contacting Daylight AI…');
    try{
      const {data:{session}}=await cloudClient.auth.getSession();if(!session)throw new Error('Please sign in again.');
      const response=await fetch('/api/chat',{method:'POST',headers:{'Content-Type':'application/json','Authorization':'Bearer '+session.access_token},body:JSON.stringify({message:text,context:plannerContext()})});
      const result=await response.json();if(!response.ok)throw new Error(result.error||'AI request failed');
      waiting.textContent=result.reply;status('Ready');
      if(window.speechSynthesis){/* spoken output is user-triggered to respect browser autoplay rules */}
    }catch(e){waiting.textContent='I could not connect yet: '+e.message;status('Connection issue');}
  }
  async function saveMemory(){
    const input=document.getElementById('aiMemoryInput'),value=input.value.trim();if(!value)return;
    try{const {data:{session}}=await cloudClient.auth.getSession();const {error}=await cloudClient.from('ai_memories').insert({user_id:session.user.id,content:value});
      if(error)throw error;input.value='';status('Memory saved');await loadMemories();
    }catch(e){status('Could not save memory: '+e.message);}
  }
  async function loadMemories(){
    const list=document.getElementById('aiMemoryList');if(!list)return;
    try{const {data,error}=await cloudClient.from('ai_memories').select('id,content,created_at').order('created_at',{ascending:false}).limit(30);
      if(error)throw error;list.innerHTML='';
      (data||[]).forEach(m=>{const row=document.createElement('div');row.className='listitem';const span=document.createElement('span');span.textContent=m.content;const del=document.createElement('button');del.className='secondary';del.textContent='Delete';del.onclick=async()=>{const {error}=await cloudClient.from('ai_memories').delete().eq('id',m.id);if(error)status(error.message);else loadMemories();};row.append(span,del);list.appendChild(row);});
      if(!data||!data.length)list.textContent='No saved memories yet.';
    }catch(e){list.textContent='Memory setup pending. Apply the supplied Supabase SQL migration.';}
  }
  function startVoice(){
    const SR=window.SpeechRecognition||window.webkitSpeechRecognition;
    if(!SR){status('Speech recognition is not supported in this browser. You can still type.');return;}
    const rec=new SR();rec.lang='en-IN';rec.interimResults=false;status('Listening…');
    rec.onresult=e=>{document.getElementById('aiInput').value=e.results[0][0].transcript;status('Speech captured. Tap Send when ready.');};
    rec.onerror=e=>status('Voice input issue: '+e.error);rec.start();
  }
  // Rebuild navigation after adding the new tab; preserve the existing active section.
  nav();render();
})();
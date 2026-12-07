/* Daylight AI — floating chat assistant, free-cloud provider edition */
(function () {
  if (window.__daylightChatInstalled) return;
  window.__daylightChatInstalled = true;

  const css = `
  #dl-chat-launcher{position:fixed;right:20px;bottom:22px;z-index:9998;width:62px;height:62px;border:0;border-radius:50%;background:#292923;color:#fff;box-shadow:0 8px 28px #29292335;display:grid;place-items:center;font-size:25px}
  #dl-chat-launcher img{width:100%;height:100%;object-fit:cover;border-radius:50%}#dl-chat-launcher:focus-visible,#dl-chat-panel button:focus-visible{outline:3px solid #c79b72;outline-offset:3px}
  #dl-chat-panel{position:fixed;right:20px;bottom:96px;z-index:9999;width:min(390px,calc(100vw - 24px));height:min(620px,calc(100dvh - 125px));background:#fffefa;border:1px solid #e9e5dc;border-radius:22px;box-shadow:0 18px 65px #29292330;display:none;flex-direction:column;overflow:hidden;color:#292923}
  #dl-chat-panel.open{display:flex}
  .dl-chat-head{display:flex;align-items:center;gap:11px;padding:15px 16px;border-bottom:1px solid #eeeae2}
  .dl-chat-orb{width:39px;height:39px;flex:none;border-radius:50%;background:#11102c url("/daylight-logo.svg") center/cover no-repeat;box-shadow:0 3px 12px #5945a533}
  .dl-chat-head strong{font:500 19px Georgia,serif}.dl-chat-head small{display:block;color:#85847b;font-size:11px;margin-top:2px}
  .dl-chat-close{margin-left:auto;border:0;background:transparent;font-size:23px;color:#777;padding:5px 9px}
  .dl-chat-messages{flex:1;overflow:auto;padding:15px;display:flex;flex-direction:column;gap:10px;background:#fcfaf6}
  .dl-chat-msg{max-width:88%;padding:10px 12px;border-radius:15px;background:#f0ede7;font-size:13px;line-height:1.5;white-space:pre-wrap;overflow-wrap:anywhere}
  .dl-chat-msg.user{align-self:flex-end;background:#292923;color:#fff}
  .dl-chat-msg.error{border:1px solid #e8c6bd;background:#fff5f2}
  .dl-chat-proposal{align-self:flex-start;max-width:92%;padding:12px;border:1px solid #d9c5ae;border-radius:14px;background:#fffaf2;font-size:13px;line-height:1.5}
  .dl-chat-proposal strong{display:block;margin-bottom:6px}.dl-chat-proposal .dl-proposal-actions{display:flex;gap:8px;margin-top:10px}
  .dl-chat-proposal button{border:1px solid #292923;border-radius:9px;padding:8px 12px;background:#292923;color:#fff}
  .dl-chat-proposal button.cancel{background:#fffefa;color:#5f5d56;border-color:#e9e5dc}
  .dl-chat-compose{padding:11px 12px;border-top:1px solid #eeeae2;background:#fffefa}
  .dl-chat-compose textarea{display:block;width:100%;min-height:43px;max-height:110px;resize:vertical;border:1px solid #e9e5dc;border-radius:12px;padding:10px;font:13px/1.4 inherit;color:#292923;background:white}
  .dl-chat-actions{display:flex;align-items:center;gap:8px;margin-top:8px}
  .dl-chat-actions button{border:1px solid #e9e5dc;background:#fffefa;border-radius:10px;padding:8px 11px;color:#5f5d56;font-size:12px}
  .dl-chat-actions button.primary{background:#292923;color:white;border-color:#292923;margin-left:auto}
  .dl-chat-status{font-size:10px;color:#85847b;margin-top:7px;min-height:14px}
  @media(max-width:520px){#dl-chat-launcher{right:15px;bottom:16px;width:56px;height:56px}#dl-chat-panel{right:8px;bottom:82px;width:calc(100vw - 16px);height:calc(100dvh - 105px);border-radius:19px}}
  `;
  const style=document.createElement('style');style.textContent=css;document.head.appendChild(style);

  const launcher=document.createElement('button');
  launcher.id='dl-chat-launcher';launcher.type='button';launcher.setAttribute('aria-label','Open Daylight assistant');launcher.innerHTML='<img src="/daylight-logo.svg" alt="">';
  const panel=document.createElement('section');panel.id='dl-chat-panel';panel.setAttribute('aria-label','Daylight assistant chat');
  panel.innerHTML=`
    <header class="dl-chat-head"><div class="dl-chat-orb"></div><div><strong>Daylight</strong><small>Friendly · thoughtful · here to help</small></div><button class="dl-chat-close" type="button" aria-label="Close chat">×</button></header>
    <div class="dl-chat-messages" id="dl-chat-messages" aria-live="polite"></div>
    <div class="dl-chat-compose"><textarea id="dl-chat-input" rows="2" placeholder="Message Daylight…"></textarea><div class="dl-chat-actions"><button id="dl-chat-mic" type="button">🎙 Speak</button><button id="dl-chat-clear" type="button">Clear chat</button><button id="dl-chat-send" class="primary" type="button">Send</button></div><div id="dl-chat-status" class="dl-chat-status">Ready when you are</div></div>`;
  document.body.append(launcher,panel);

  const $=id=>document.getElementById(id);
  let pendingProposal=null;
  const close=()=>{panel.classList.remove('open');launcher.setAttribute('aria-expanded','false')};
  const open=()=>{panel.classList.add('open');launcher.setAttribute('aria-expanded','true');renderHistory()};
  launcher.setAttribute('aria-expanded','false');
  launcher.addEventListener('click',()=>panel.classList.contains('open')?close():open());
  panel.querySelector('.dl-chat-close').addEventListener('click',close);
  document.addEventListener('keydown',e=>{if(e.key==='Escape'&&panel.classList.contains('open'))close()});

  function historyKey(userId){return 'dl_ai_chat_'+userId}
  function getHistory(userId){try{return JSON.parse(localStorage.getItem(historyKey(userId))||'[]').slice(-30)}catch{return []}}
  function setHistory(userId,items){localStorage.setItem(historyKey(userId),JSON.stringify(items.slice(-30)))}
  function addBubble(text,role,extra=''){const el=document.createElement('div');el.className='dl-chat-msg '+role+' '+extra;el.textContent=text;$('dl-chat-messages').appendChild(el);$('dl-chat-messages').scrollTop=$('dl-chat-messages').scrollHeight;return el}
  function renderHistory(){
    const box=$('dl-chat-messages');box.replaceChildren();
    const userId=window.cloudUser&&window.cloudUser.id;
    const items=userId?getHistory(userId):[];
    if(!items.length)addBubble('Hello! I’m Daylight. I can help organise your day, think through decisions and understand your planner. What would you like to work on?','assistant');
    else items.forEach(m=>addBubble(m.content,m.role==='user'?'user':'assistant'));
  }
  function setStatus(s){$('dl-chat-status').textContent=s}
  function proposalDescription(p){
    if(p.type==='add_note')return 'Notebook note: '+p.text;
    if(p.type==='create_event')return 'Calendar event: '+p.title+' · '+p.date;
    if(p.type==='add_task')return 'Task: '+p.title+' · '+p.category;
    if(p.type==='complete_task')return 'Mark completed: '+p.title;
    if(p.type==='edit_task')return 'Task: '+p.current_title+' → '+(p.new_title||p.current_title)+(p.category?' · '+p.category:'');
    return 'Requested planner change';
  }
  function showProposal(p){
    pendingProposal=p;
    const card=document.createElement('div');card.className='dl-chat-proposal';
    const heading=document.createElement('strong');heading.textContent=p.label||'Confirm this change';
    const detail=document.createElement('div');detail.textContent=proposalDescription(p);
    const actions=document.createElement('div');actions.className='dl-proposal-actions';
    const yes=document.createElement('button');yes.type='button';yes.textContent='Confirm & save';
    const no=document.createElement('button');no.type='button';no.className='cancel';no.textContent='Cancel';
    yes.addEventListener('click',confirmProposal);no.addEventListener('click',()=>{pendingProposal=null;card.remove();addBubble('No changes made.','assistant');setStatus('Ready');});
    actions.append(yes,no);card.append(heading,detail,actions);$('dl-chat-messages').appendChild(card);$('dl-chat-messages').scrollTop=$('dl-chat-messages').scrollHeight;
  }
  async function confirmProposal(){
    if(!pendingProposal)return;
    const proposal=pendingProposal;pendingProposal=null;
    const card=$('dl-chat-messages').querySelector('.dl-chat-proposal');
    if(card)card.remove();
    const bubble=addBubble('Saving your confirmed change…','assistant');
    $('dl-chat-send').disabled=true;setStatus('Saving securely…');
    try{
      const {data:{session}}=await cloudClient.auth.getSession();
      if(!session)throw new Error('Please sign in again.');
      const {data,error}=await cloudClient.functions.invoke('daylight-chat',{body:{confirmed:true,confirmAction:proposal}});
      if(error){let detail='';try{const p=await error.context?.json();detail=p?.error||''}catch{}throw new Error(detail||error.message);}
      if(!data?.saved)throw new Error(data?.error||'The change was not confirmed as saved.');
      bubble.textContent=data.reply||'Saved to your planner.';
      const userId=session.user.id,history=getHistory(userId);history.push({role:'assistant',content:bubble.textContent});setHistory(userId,history);
      setStatus('Saved · syncing planner');
    }catch(err){bubble.classList.add('error');bubble.textContent=err.message;setStatus('Save failed · no success reported');}
    finally{$('dl-chat-send').disabled=false}
  }
  function plannerContext(){
    return {activeSection:typeof active!=='undefined'?active:'Today'};
  }
  async function send(){
    const input=$('dl-chat-input'),message=input.value.trim();if(!message)return;
    if(typeof cloudClient==='undefined'){setStatus('Planner is still connecting. Please wait a moment.');return}
    const {data:{session}}=await cloudClient.auth.getSession();
    if(!session){setStatus('Please sign in to use Daylight.');return}
    const userId=session.user.id,history=getHistory(userId);
    history.push({role:'user',content:message});setHistory(userId,history);
    addBubble(message,'user');input.value='';
    const pending=addBubble('Thinking…','assistant');$('dl-chat-send').disabled=true;setStatus('Connecting to the free AI service…');
    try{
      const {data:result,error}=await cloudClient.functions.invoke('daylight-chat',{body:{message,history:history.slice(-12),context:plannerContext()}});
      if(error){
        let detail='';
        try{const payload=await error.context?.json();detail=payload?.error||payload?.message||''}catch{}
        throw new Error(detail||error.message||'The AI service could not respond.');
      }
      pending.textContent=result?.reply||'I could not generate a response.';
      history.push({role:'assistant',content:pending.textContent});setHistory(userId,history);
      if(result?.actionProposal)showProposal(result.actionProposal);
      setStatus(result?.actionProposal?'Awaiting your confirmation':'Ready');
    }catch(error){pending.classList.add('error');pending.textContent=error.message;setStatus('Free service unavailable or quota reached. No paid fallback is enabled.');}
    finally{$('dl-chat-send').disabled=false}
  }
  $('dl-chat-send').addEventListener('click',send);
  $('dl-chat-input').addEventListener('keydown',e=>{if(e.key==='Enter'&&!e.shiftKey){e.preventDefault();send()}});
  $('dl-chat-clear').addEventListener('click',async()=>{
    const {data:{session}}=await cloudClient.auth.getSession();
    if(session)localStorage.removeItem(historyKey(session.user.id));renderHistory();setStatus('This device’s chat history was cleared.');
  });
  $('dl-chat-mic').addEventListener('click',()=>{
    const Speech=window.SpeechRecognition||window.webkitSpeechRecognition;
    if(!Speech){setStatus('Speech recognition is not supported in this browser. Type your message instead.');return}
    const rec=new Speech();rec.lang='en-IN';rec.interimResults=false;setStatus('Listening…');
    rec.onresult=e=>{$('dl-chat-input').value=e.results[0][0].transcript;setStatus('Voice captured. Review and tap Send.')};
    rec.onerror=e=>setStatus('Voice input unavailable: '+e.error);rec.start();
  });
  window.addEventListener('storage',e=>{if(e.key&&e.key.startsWith('dl_ai_chat_')&&panel.classList.contains('open'))renderHistory()});
  if(typeof cloudClient!=='undefined'){
    cloudClient.auth.getSession().then(({data})=>{launcher.style.display=data.session?'grid':'none'});
    cloudClient.auth.onAuthStateChange((_event,session)=>{launcher.style.display=session?'grid':'none';if(!session)close()});
  } else { launcher.style.display='none'; }
})();
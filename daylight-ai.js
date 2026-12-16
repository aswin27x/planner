/* Daylight AI — floating chat assistant, free-cloud provider edition */
(function () {
  if (window.__daylightChatInstalled) return;
  window.__daylightChatInstalled = true;

  const css = `
  #dl-chat-launcher{position:fixed;right:20px;bottom:22px;z-index:9998;width:66px;height:66px;padding:0;border:0;border-radius:50%;background:transparent;display:grid;place-items:center;filter:drop-shadow(0 8px 15px #16152b66)}
  #dl-chat-launcher:focus-visible,#dl-chat-panel button:focus-visible{outline:3px solid #c79b72;outline-offset:3px}

  .dl-orb{--orb-size:100%;position:relative;width:var(--orb-size);height:var(--orb-size);display:block;flex:none;border-radius:50%;overflow:hidden;isolation:isolate;background:radial-gradient(ellipse at 33% 24%,#344b70 0%,#14243d 28%,#071326 63%,#030916 100%);box-shadow:inset 0 2px 5px #d9f5ff8c,inset 0 -9px 18px #000b,0 0 0 1px #8edaff88,0 0 18px #4aa9ff55}
  .dl-orb:before{content:"";position:absolute;inset:-18%;border-radius:50%;z-index:-1;background:conic-gradient(from 15deg,transparent 0 17%,#5edbff55 23%,#8c68ff66 36%,transparent 48% 65%,#42c9ff66 78%,transparent 91%);filter:blur(8px);animation:dl-nebula-turn 18s linear infinite}
  .dl-orb:after{content:"";position:absolute;inset:2%;border-radius:50%;background:linear-gradient(135deg,#ffffffa8 0%,#ffffff30 9%,transparent 25% 72%,#5b80ff22 100%);box-shadow:inset 0 0 13px #8edbff33;pointer-events:none}
  .dl-orb-cloud{position:absolute;inset:15%;border-radius:50%;background:radial-gradient(ellipse at 28% 72%,#1b9de655,transparent 42%),radial-gradient(ellipse at 72% 70%,#8e48e766,transparent 42%),radial-gradient(ellipse at 54% 38%,#182c50 0%,transparent 70%);filter:blur(5px);animation:dl-cloud-drift 7s ease-in-out infinite alternate}

  .dl-orb-eyes{position:absolute;left:50%;top:53%;width:58%;display:flex;justify-content:space-between;align-items:center;transform:translate(-50%,-50%);z-index:2}
  .dl-eye{display:block;width:34%;height:9px;border-top:4px solid #b9f4ff;border-radius:55% 55% 0 0;filter:drop-shadow(0 0 4px #67dfff);animation:dl-blink 5.8s infinite;transform-origin:center 70%}
  .dl-eye:last-child{animation-delay:.08s}
  .dl-orb-mouth{position:absolute;z-index:2;left:50%;top:64%;width:12%;height:5px;transform:translateX(-50%);border-bottom:2px solid #b9f4ff;border-radius:0 0 50% 50%;filter:drop-shadow(0 0 3px #67dfff)}
  .dl-expr-look .dl-orb-eyes{transform:translate(-46%,-50%) rotate(7deg)}
  .dl-expr-smile .dl-orb-mouth{width:23%;height:8px;border-bottom-width:3px}
  .dl-expr-laugh .dl-orb-mouth{width:18%;height:12px;border:2px solid #b9f4ff;border-top:0;border-radius:0 0 50% 50%;background:#8bdfff55}
  .dl-expr-laugh .dl-eye{height:4px;border-radius:50%;transform:rotate(-12deg)}
  .dl-expr-sleep .dl-eye{height:2px;background:transparent;border-top:2px solid #b9f4ff;box-shadow:none;animation:none}
  .dl-expr-sleep .dl-eye:after{display:none}
  .dl-expr-sleep .dl-orb-mouth{width:8%;height:3px;border:0;border-bottom:1px solid #b9f4ff;opacity:.65}
  .dl-expr-sleep{animation:dl-sleep-float 3s ease-in-out infinite}
  .dl-expr-think .dl-orb-eyes{transform:translate(-50%,-50%) rotate(-8deg)}
  .dl-expr-think .dl-eye:first-child{transform:scaleY(.7)}
  .dl-expr-think .dl-orb-mouth{width:5%;height:5px;border:1px solid #b9f4ff;border-radius:50%}
  @keyframes dl-sleep-float{0%,100%{transform:translateY(0)}50%{transform:translateY(2px)}}

  .dl-orb-listener{position:absolute;inset:-8%;border:1px solid #73dfff88;border-radius:50%;opacity:0;transform:scale(.82);pointer-events:none}
  .dl-state-listening .dl-orb-listener{opacity:1;animation:dl-listen-pulse 1.25s ease-out infinite}
  .dl-state-thinking:before{animation-duration:2.2s}.dl-state-thinking .dl-orb-cloud{animation-duration:1.8s;filter:blur(3px) brightness(1.35)}
  .dl-state-thinking .dl-eye{height:3px;border-top-width:3px;animation:dl-think 1s ease-in-out infinite alternate}
  .dl-state-speaking{animation:dl-speak-bob .34s ease-in-out infinite alternate}.dl-state-speaking .dl-eye{animation:dl-speak-eye .34s ease-in-out infinite alternate}
  @keyframes dl-nebula-turn{to{transform:rotate(360deg)}}@keyframes dl-cloud-drift{from{transform:translate(-3%,-2%) scale(.96)}to{transform:translate(4%,3%) scale(1.07)}}
  @keyframes dl-blink{0%,43%,47%,100%{transform:scaleY(1)}45%{transform:scaleY(.12)}}@keyframes dl-listen-pulse{0%{transform:scale(.82);opacity:.8}100%{transform:scale(1.22);opacity:0}}
  @keyframes dl-think{from{transform:scaleX(.65) translateY(1px)}to{transform:scaleX(1.05) translateY(-1px)}}@keyframes dl-speak-bob{from{transform:scale(.98)}to{transform:scale(1.035)}}@keyframes dl-speak-eye{from{transform:scaleY(.75)}to{transform:scaleY(1.2)}}
  @media(prefers-reduced-motion:reduce){.dl-orb:before,.dl-orb-cloud,.dl-eye,.dl-state-listening .dl-orb-listener,.dl-state-speaking{animation:none!important}}

  .dl-chat-head .dl-chat-list,.dl-chat-head .dl-chat-new{border:1px solid #e9e5dc;background:#fffefa;color:#5f5d56;border-radius:9px;padding:7px 9px;font-size:11px}
  .dl-chat-list-item{display:flex;align-items:center;gap:8px;padding:10px;border:1px solid #eeeae2;border-radius:11px;background:#fffefa;color:#292923;margin-bottom:8px}
  .dl-chat-list-item>button:first-child{flex:1;min-width:0;text-align:left;border:0;background:transparent;color:inherit;padding:2px}
  .dl-chat-list-item small{display:block;color:#85847b;font-size:10px;margin-top:3px}
  .dl-chat-list-item .dl-chat-delete{border:0;background:transparent;color:#9b655b;padding:7px}
  #dl-chat-panel{position:fixed;right:20px;bottom:96px;z-index:9999;width:min(390px,calc(100vw - 24px));height:min(620px,calc(100dvh - 125px));background:#fffefa;border:1px solid #e9e5dc;border-radius:22px;box-shadow:0 18px 65px #29292330;display:none;flex-direction:column;overflow:hidden;color:#292923}
  #dl-chat-panel.open{display:flex}
  .dl-chat-head{display:flex;align-items:center;gap:11px;padding:15px 16px;border-bottom:1px solid #eeeae2}
  .dl-chat-orb{--orb-size:39px}
  .dl-chat-head strong{font:500 19px Georgia,serif}.dl-chat-head small{display:block;color:#85847b;font-size:11px;margin-top:2px}
  .dl-chat-minimize,.dl-chat-close{border:0;background:transparent;font-size:23px;color:#777;padding:5px 8px;line-height:1}.dl-chat-minimize{margin-left:auto;font-size:27px}.dl-chat-close{margin-left:0}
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

  /* Bloub-inspired character: soft black blob, white expressive eyes, orbit accents */
  #dl-chat-launcher{filter:drop-shadow(0 8px 16px #0003)}
  .dl-orb{background:#08090c!important;border:1px solid #22252c;box-shadow:0 8px 24px #0003,inset 0 1px 2px #ffffff18!important;overflow:visible!important;animation:dl-blob-breathe 4.8s ease-in-out infinite}
  .dl-orb:before{z-index:0;inset:-13%;border-radius:50%;background:conic-gradient(from 0deg,transparent 0 9%,#ff7b9b 12%,#ffd36e 18%,#67d8d0 25%,#9c83ff 33%,transparent 42% 60%,#ff7b9b 68%,#67d8d0 77%,transparent 88%);filter:blur(1.5px);opacity:0;animation:dl-orbit-idle 9s linear infinite}
  .dl-orb:after{z-index:1;inset:-2%;border:1px solid #ffffff0c;background:transparent;box-shadow:none}
  .dl-orb-cloud{display:none}
  .dl-orb-eyes{top:47%;width:46%;align-items:center;gap:19%;justify-content:center}
  .dl-eye{width:31%;height:15px;background:#f7f7f5;border:0;border-radius:70% 42% 65% 45%;filter:none;box-shadow:none;animation:dl-blob-blink 5.5s infinite;transform:rotate(-18deg)}
  .dl-eye:last-child{transform:rotate(-18deg);animation-delay:.12s}
  .dl-orb-mouth{top:65%;width:0;height:0;border:0;border-bottom:0;filter:none;opacity:0}
  .dl-expr-look .dl-orb-eyes{top:45%;transform:translate(-46%,-50%) rotate(9deg)}
  .dl-expr-smile .dl-orb-mouth{opacity:1;top:62%;width:17%;height:9px;border:0;border-bottom:3px solid #f7f7f5;border-radius:0 0 50% 50%}
  .dl-expr-laugh .dl-orb-mouth{opacity:1;top:61%;width:13%;height:12px;border:0;border-radius:0 0 50% 50%;background:#f7f7f5}
  .dl-expr-laugh .dl-eye{height:5px;border-radius:50%;transform:rotate(-18deg) scaleY(.55)}
  .dl-expr-sleep .dl-eye{height:4px;background:#f7f7f5;border:0;border-radius:50%;animation:none;transform:rotate(-12deg) scaleY(.55)}
  .dl-expr-sleep .dl-orb-mouth{opacity:1;top:64%;width:7%;height:3px;border-bottom:2px solid #f7f7f5}
  .dl-expr-think .dl-eye:first-child{height:10px;transform:rotate(-18deg) scaleY(.72)}
  .dl-expr-think .dl-eye:last-child{height:17px;transform:rotate(-18deg)}
  .dl-expr-think .dl-orb-mouth{opacity:1;top:65%;width:5px;height:5px;border:2px solid #f7f7f5;border-radius:50%}
  .dl-expr-surprise .dl-eye{height:22px;width:27%;border-radius:50%;transform:rotate(0)}
  .dl-expr-surprise .dl-orb-mouth{opacity:1;top:64%;width:10px;height:12px;border:2px solid #f7f7f5;border-radius:50%}
  .dl-state-listening:before,.dl-state-thinking:before,.dl-state-speaking:before{opacity:.95;animation-duration:3.2s}
  .dl-state-listening .dl-orb-eyes{transform:translate(-50%,-50%) scale(1.12)}
  .dl-state-thinking .dl-orb-eyes{transform:translate(-50%,-50%) rotate(-7deg)}
  .dl-state-speaking{animation:dl-blob-talk .38s ease-in-out infinite alternate}
  .dl-state-speaking .dl-orb-mouth{opacity:1;top:62%;width:12%;height:8px;border:0;border-bottom:3px solid #f7f7f5;border-radius:0 0 50% 50%}
  .dl-orb-listener{inset:-17%;border:2px solid #79d8e8;border-radius:48% 52% 46% 54%;opacity:0}
  .dl-state-listening .dl-orb-listener{opacity:.8;animation:dl-listen-pulse 1.5s ease-out infinite}
  @keyframes dl-blob-breathe{0%,100%{border-radius:48% 52% 51% 49%/49% 47% 53% 51%;transform:scale(1)}50%{border-radius:53% 47% 46% 54%/46% 54% 46% 54%;transform:scale(1.025, .99)}}
  @keyframes dl-orbit-idle{to{transform:rotate(360deg)}}
  @keyframes dl-blob-blink{0%,44%,48%,100%{transform:rotate(-18deg) scaleY(1)}46%{transform:rotate(-18deg) scaleY(.08)}}
  @keyframes dl-blob-talk{from{transform:scale(1)}to{transform:scale(1.045,.97)}}
  @media(prefers-reduced-motion:reduce){.dl-orb,.dl-orb:before,.dl-eye,.dl-state-speaking{animation:none!important}}

  /* Minimal monochrome character: remove every orbit/rainbow layer in all states. */
  .dl-orb:before{display:none!important;content:none!important;animation:none!important;background:none!important;filter:none!important}
  .dl-orb{box-shadow:0 5px 16px #0002,inset 0 1px 2px #ffffff12!important;border-color:#202127!important}
  .dl-orb:after{border:0!important;background:transparent!important;box-shadow:none!important}
  .dl-orb-listener{border:1px solid #ffffff24!important;inset:-9%!important}
  .dl-state-listening .dl-orb-listener{animation:dl-listen-pulse 1.8s ease-out infinite!important;opacity:.55!important}
  .dl-state-thinking:before,.dl-state-speaking:before{display:none!important;opacity:0!important;animation:none!important}
  .dl-state-speaking{animation:dl-blob-talk .55s ease-in-out infinite alternate!important}
  .dl-state-speaking .dl-orb-mouth{border-bottom-color:#f7f7f5!important}
  @media(prefers-reduced-motion:reduce){.dl-orb,.dl-orb-listener,.dl-state-listening .dl-orb-listener,.dl-state-speaking{animation:none!important}}

  /* Keep the thinking state calm: a steady face and a tiny typing indicator. */
  .dl-state-thinking:before{opacity:0!important;animation:none!important}
  .dl-state-thinking .dl-orb-eyes{transform:translate(-50%,-50%)}
  .dl-state-thinking .dl-eye{height:15px;border:0;background:#f7f7f5;animation:dl-blob-blink 5.5s infinite}
  .dl-state-thinking{animation:none!important}
  .dl-chat-msg.dl-thinking{display:flex;align-items:center;gap:5px;min-height:36px}
  .dl-chat-msg-tools{display:flex;gap:5px;margin-top:5px;opacity:.72}.dl-chat-msg-tools button{border:0;background:transparent;color:#777;font-size:10px;padding:2px 5px}
  .dl-expr-shy .dl-orb-eyes{transform:translate(-50%,-43%) rotate(12deg) scale(.9)}.dl-expr-shy .dl-eye{height:10px!important;transform:rotate(-22deg) scaleY(.8)}
  .dl-expr-happy .dl-orb-mouth{opacity:1!important;top:62%;width:18%;height:8px;border:0;border-bottom:3px solid #f7f7f5;border-radius:0 0 50% 50%}
  .dl-expr-annoyed .dl-orb-eyes{transform:translate(-50%,-50%) rotate(-5deg)}.dl-expr-annoyed .dl-eye{height:7px!important;transform:rotate(12deg)}
  .dl-expr-happy{animation:dl-blob-breathe .35s ease-in-out 2}.dl-expr-shy{animation:dl-blob-breathe .6s ease-in-out 1}

  .dl-chat-msg.dl-thinking:after{content:"";width:4px;height:4px;margin-left:1px;border-radius:50%;background:#777;box-shadow:7px 0 #777,14px 0 #777;animation:dl-thinking-dots 1.2s ease-in-out infinite}
  @keyframes dl-thinking-dots{0%,60%,100%{opacity:.35;transform:translateY(0)}30%{opacity:1;transform:translateY(-2px)}}

  /* Little touch reactions: bashful, cheerful, and grumpy Bloub. */
  .dl-expr-shy .dl-orb-eyes{top:51%;transform:translate(-50%,-50%) rotate(12deg) scale(.88)}
  .dl-expr-shy .dl-eye{height:9px;transform:rotate(-28deg) scaleY(.7)}
  .dl-expr-shy .dl-orb-mouth{opacity:1;top:65%;width:5px;height:5px;border:1.5px solid #f7f7f5;border-radius:50%}
  .dl-expr-happy .dl-orb-eyes{transform:translate(-50%,-50%) scale(1.12)}
  .dl-expr-happy .dl-eye{height:5px;border-radius:50%;transform:rotate(-18deg) scaleY(.65)}
  .dl-expr-happy .dl-orb-mouth{opacity:1;top:60%;width:20%;height:11px;border:0;border-bottom:3px solid #f7f7f5;border-radius:0 0 50% 50%}
  .dl-expr-annoyed .dl-orb-eyes{transform:translate(-50%,-50%) translateY(2px) scale(.96)}
  .dl-expr-annoyed .dl-eye:first-child{transform:rotate(18deg) scaleY(.7)}
  .dl-expr-annoyed .dl-eye:last-child{transform:rotate(-35deg) scaleY(.7)}
  .dl-expr-annoyed .dl-orb-mouth{opacity:1;top:65%;width:12%;height:0;border:0;border-top:2px solid #f7f7f5;border-radius:0}
  .dl-touch-shy{animation:dl-touch-shy .72s ease!important}
  .dl-touch-happy{animation:dl-touch-happy .72s cubic-bezier(.2,.8,.3,1.3)!important}
  .dl-touch-annoyed{animation:dl-touch-annoyed .62s ease!important}
  @keyframes dl-touch-shy{0%,100%{transform:scale(1)}25%{transform:translateX(-3px) rotate(-5deg) scale(.96)}55%{transform:translateX(2px) rotate(4deg) scale(1.03)}}
  @keyframes dl-touch-happy{0%,100%{transform:scale(1)}35%{transform:translateY(-7px) scale(1.08)}65%{transform:translateY(1px) scale(.98)}}
  @keyframes dl-touch-annoyed{0%,100%{transform:translateX(0)}20%,60%{transform:translateX(-3px) rotate(-3deg)}40%,80%{transform:translateX(3px) rotate(3deg)}}
  `;
  const style=document.createElement('style');style.textContent=css;document.head.appendChild(style);

  const launcher=document.createElement('button');
  launcher.id='dl-chat-launcher';launcher.type='button';launcher.setAttribute('aria-label','Open Daylight assistant');launcher.innerHTML='<span class="dl-orb dl-state-idle" aria-hidden="true"><span class="dl-orb-cloud"></span><span class="dl-orb-eyes"><i class="dl-eye"></i><i class="dl-eye"></i></span><span class="dl-orb-mouth"></span><span class="dl-orb-listener"></span></span>';
  const panel=document.createElement('section');panel.id='dl-chat-panel';panel.setAttribute('aria-label','Daylight assistant chat');
  panel.innerHTML=`
    <header class="dl-chat-head"><div class="dl-chat-orb dl-orb dl-state-idle" aria-hidden="true"><span class="dl-orb-cloud"></span><span class="dl-orb-eyes"><i class="dl-eye"></i><i class="dl-eye"></i></span><span class="dl-orb-listener"></span></div><div><strong>Daylight</strong><small>Friendly · thoughtful · here to help</small></div><button class="dl-chat-list" type="button">Chats</button><button class="dl-chat-new" type="button" aria-label="New chat">＋</button><button class="dl-chat-minimize" type="button" aria-label="Minimize chat" title="Minimize">−</button><button class="dl-chat-close" type="button" aria-label="Close chat">×</button></header>
    <div class="dl-chat-messages" id="dl-chat-messages" aria-live="polite"></div>
    <div class="dl-chat-compose"><textarea id="dl-chat-input" rows="2" placeholder="Message Daylight…"></textarea><div class="dl-chat-actions"><select id="dl-chat-engine" aria-label="AI engine" style="border:1px solid #e9e5dc;border-radius:10px;padding:8px;background:#fffefa;color:#5f5d56;font-size:12px"><option value="local">Local AI · Ollama</option><option value="cloud">Cloud AI · Gemini</option></select><button id="dl-chat-mic" type="button">🎙 Speak</button><button id="dl-chat-clear" type="button">Clear chat</button><button id="dl-chat-send" class="primary" type="button">Send</button></div><div id="dl-chat-status" class="dl-chat-status">Ready when you are</div></div>`;
  document.body.append(launcher,panel);

  const $=id=>document.getElementById(id);
  let pendingProposal=null, minimized=false;
  const close=()=>{panel.classList.remove('open');launcher.setAttribute('aria-expanded','false');minimized=false};
  const minimize=()=>{minimized=true;panel.classList.remove('open');launcher.setAttribute('aria-expanded','false')};
  const open=()=>{panel.classList.add('open');launcher.setAttribute('aria-expanded','true');if(!minimized)renderHistory();minimized=false};
  launcher.setAttribute('aria-expanded','false');
  let touchReactionIndex=0,touchReactionTimer=null;
  function playTouchReaction(){
    const reactions=['shy','happy','annoyed'];const reaction=reactions[touchReactionIndex++%reactions.length];
    orbNodes().forEach(el=>{el.classList.remove('dl-touch-shy','dl-touch-happy','dl-touch-annoyed');el.classList.add('dl-touch-'+reaction)});
    setExpression(reaction);
    clearTimeout(touchReactionTimer);
    touchReactionTimer=setTimeout(()=>{orbNodes().forEach(el=>el.classList.remove('dl-touch-shy','dl-touch-happy','dl-touch-annoyed'));setExpression('neutral')},850);
  }
  launcher.addEventListener('click',()=>{wakeOrb();playTouchReaction();panel.classList.contains('open')?close():open()});
  panel.querySelector('.dl-chat-close').addEventListener('click',()=>{wakeOrb();close()});
  panel.querySelector('.dl-chat-minimize').addEventListener('click',()=>minimize());
  document.addEventListener('keydown',e=>{if(e.key==='Escape'&&panel.classList.contains('open'))close()});

  function historyKey(userId){return 'dl_ai_chat_'+userId}
  function getHistory(userId){try{return JSON.parse(localStorage.getItem(historyKey(userId))||'[]').slice(-30)}catch{return []}}
  function setHistory(userId,items){localStorage.setItem(historyKey(userId),JSON.stringify(items.slice(-30)))}
  function addBubble(text,role,extra=''){const el=document.createElement('div');el.className='dl-chat-msg '+role+' '+extra;el.textContent=text;$('dl-chat-messages').appendChild(el);$('dl-chat-messages').scrollTop=$('dl-chat-messages').scrollHeight;return el}
  let activeChatId=null,activeChatUpdatedAt=null,activeChatUserId=null,activeMessages=[],chatRows=[],chatChannel=null,chatSyncBusy=false,chatListMode=false;
  const chatTable=()=>cloudClient.from('daylight_ai_conversations');
  function chatTitle(messages){const first=messages.find(m=>m.role==='user'&&String(m.content||'').trim());return (first?String(first.content).trim():'New chat').slice(0,80)||'New chat'}
  async function fetchChatList(userId){
    const {data,error}=await chatTable().select('id,title,updated_at,created_at,messages').eq('user_id',userId).order('updated_at',{ascending:false}).limit(60);
    if(error)throw error;chatRows=data||[];
    const migrationKey='dl_ai_chat_migrated_'+userId;
    if(localStorage.getItem(migrationKey)!=='1'){
      const legacy=getHistory(userId);
      if(legacy.length){
        const {data:created,error:createError}=await chatTable().insert({user_id:userId,title:chatTitle(legacy),messages:legacy.slice(-100)}).select('id,title,updated_at,created_at,messages').single();
        if(createError)throw createError;chatRows.unshift(created);
      }
      localStorage.setItem(migrationKey,'1');
    }
    if(activeChatId&&!chatRows.some(c=>c.id===activeChatId)){activeChatId=null;activeChatUpdatedAt=null;activeMessages=[];}
    if(!activeChatId&&chatRows.length){const first=chatRows[0];activeChatId=first.id;activeChatUpdatedAt=first.updated_at;activeMessages=Array.isArray(first.messages)?first.messages:[];}
    activeChatUserId=userId;
    return chatRows;
  }
  async function refreshActiveChat(){
    if(!activeChatId||!activeChatUserId)return;
    const {data,error}=await chatTable().select('id,title,updated_at,messages').eq('id',activeChatId).eq('user_id',activeChatUserId).maybeSingle();
    if(error)throw error;if(!data)return;
    activeChatUpdatedAt=data.updated_at;activeMessages=Array.isArray(data.messages)?data.messages:[];
    const at=chatRows.findIndex(c=>c.id===data.id);if(at>=0)chatRows[at]={...chatRows[at],...data};
  }
  async function createChat(){
    const userId=window.cloudUser&&window.cloudUser.id;if(!userId)throw new Error('Please sign in to save chats.');
    const {data,error}=await chatTable().insert({user_id:userId,title:'New chat',messages:[]}).select('id,title,updated_at,created_at,messages').single();
    if(error)throw error;activeChatId=data.id;activeChatUpdatedAt=data.updated_at;activeChatUserId=userId;activeMessages=[];chatRows.unshift(data);return data;
  }
  async function persistChat(){
    const userId=window.cloudUser&&window.cloudUser.id;if(!userId)throw new Error('Please sign in again.');
    if(!activeChatId)await createChat();
    const now=new Date().toISOString(),messages=activeMessages.slice(-100),title=chatTitle(messages);
    chatSyncBusy=true;
    try{
      let query=chatTable().update({messages,title,updated_at:now}).eq('id',activeChatId).eq('user_id',userId);
      if(activeChatUpdatedAt)query=query.eq('updated_at',activeChatUpdatedAt);
      const {data,error}=await query.select('id,title,updated_at,messages').maybeSingle();
      if(error)throw error;
      if(!data){await refreshActiveChat();renderHistory();throw new Error('This chat changed on another device. The latest version has been synced; please send your message again.');}
      activeChatUpdatedAt=data.updated_at;activeMessages=Array.isArray(data.messages)?data.messages:messages;
      const at=chatRows.findIndex(c=>c.id===data.id);if(at>=0)chatRows[at]={...chatRows[at],...data};else chatRows.unshift(data);
      localStorage.setItem(historyKey(userId),JSON.stringify(activeMessages.slice(-30)));
    }finally{chatSyncBusy=false;}
  }
  function renderHistory(){
    chatListMode=false;const box=$('dl-chat-messages');box.replaceChildren();
    const items=activeMessages||[];
    if(!items.length)addBubble('Hello! I’m Daylight. I can help organise your day, think through decisions and understand your planner. What would you like to work on?','assistant');
    else items.forEach((m,i)=>{const bubble=addBubble(m.content,m.role==='user'?'user':'assistant');const tools=document.createElement('div');tools.className='dl-chat-msg-tools';if(m.role==='user'){const edit=document.createElement('button');edit.type='button';edit.textContent='Edit';edit.addEventListener('click',()=>editChatMessage(i));tools.appendChild(edit)}const del=document.createElement('button');del.type='button';del.textContent='Delete';del.addEventListener('click',()=>deleteChatMessage(i));tools.appendChild(del);bubble.appendChild(tools)});
    $('dl-chat-list').textContent='Chats';
  }
  async function editChatMessage(index){const item=activeMessages[index];if(!item||item.role!=='user')return;const next=prompt('Edit your message (this changes saved history only; it does not resend it):',item.content);if(next===null)return;if(!next.trim()){alert('Message cannot be empty.');return}activeMessages[index]={...item,content:next.trim()};try{await persistChat();renderHistory();setStatus('Chat updated · synced');}catch(e){setStatus(e.message);}}
  async function deleteChatMessage(index){if(!activeMessages[index]||!confirm('Delete this message from this conversation?'))return;activeMessages.splice(index,1);try{await persistChat();renderHistory();setStatus('Message deleted · synced');}catch(e){setStatus(e.message);}}
  function renderChatList(){
    chatListMode=true;const box=$('dl-chat-messages');box.replaceChildren();$('dl-chat-list').textContent='Back';
    if(!chatRows.length){addBubble('No saved conversations yet. Start a new chat.','assistant');return;}
    chatRows.forEach(row=>{const item=document.createElement('div');item.className='dl-chat-list-item';const openBtn=document.createElement('button');openBtn.type='button';const title=document.createElement('strong');title.textContent=row.title||'New chat';const meta=document.createElement('small');meta.textContent=new Date(row.updated_at||row.created_at).toLocaleString();openBtn.append(title,meta);openBtn.addEventListener('click',async()=>{activeChatId=row.id;activeChatUserId=window.cloudUser.id;try{await refreshActiveChat();renderHistory();setStatus('Conversation loaded · synced');}catch(e){setStatus('Could not load chat: '+e.message);}});const del=document.createElement('button');del.type='button';del.className='dl-chat-delete';del.textContent='Delete';del.addEventListener('click',async()=>{if(!confirm('Delete this conversation and all its messages?'))return;const {error}=await chatTable().delete().eq('id',row.id).eq('user_id',window.cloudUser.id);if(error){setStatus('Could not delete chat: '+error.message);return;}chatRows=chatRows.filter(c=>c.id!==row.id);if(activeChatId===row.id){activeChatId=null;activeChatUpdatedAt=null;activeMessages=[];}renderChatList();setStatus('Conversation deleted.');});item.append(openBtn,del);box.appendChild(item);});
  }
  async function initChatSync(){
    const {data:{session}}=await cloudClient.auth.getSession();if(!session)return;
    const userId=session.user.id;await fetchChatList(userId);
    if(chatChannel)cloudClient.removeChannel(chatChannel);
    chatChannel=cloudClient.channel('daylight-ai-chats-'+userId).on('postgres_changes',{event:'*',schema:'public',table:'daylight_ai_conversations',filter:'user_id=eq.'+userId},async payload=>{
      if(chatSyncBusy)return;
      try{await fetchChatList(userId);if(payload.new&&payload.new.id===activeChatId){await refreshActiveChat();if(panel.classList.contains('open')&&!chatListMode)renderHistory();}else if(panel.classList.contains('open')&&chatListMode)renderChatList();else if(panel.classList.contains('open')&&!activeChatId)renderHistory();}catch(e){setStatus('Chat sync paused: '+e.message);}
    }).subscribe();
    if(panel.classList.contains('open'))renderHistory();
  }
  $('dl-chat-list').addEventListener('click',async()=>{if(chatListMode){renderHistory();return;}try{await fetchChatList(window.cloudUser.id);renderChatList();}catch(e){setStatus('Could not load conversations: '+e.message);}});
  $('dl-chat-new').addEventListener('click',()=>{activeChatId=null;activeChatUpdatedAt=null;activeMessages=[];renderHistory();setStatus('New conversation · ready');});
  function setStatus(s){$('dl-chat-status').textContent=s}
  const orbNodes=()=>document.querySelectorAll('#dl-chat-launcher .dl-orb,.dl-chat-head .dl-orb');
  function setExpression(expression){orbNodes().forEach(el=>{el.classList.remove('dl-expr-sleep','dl-expr-look','dl-expr-smile','dl-expr-laugh','dl-expr-think','dl-expr-surprise','dl-expr-shy','dl-expr-happy','dl-expr-annoyed');if(expression)el.classList.add('dl-expr-'+expression)})}
  function setOrbState(state){
    orbNodes().forEach(el=>{
      el.classList.remove('dl-state-idle','dl-state-listening','dl-state-thinking','dl-state-speaking');
      el.classList.add('dl-state-'+state);
    });
    if(state==='listening')setExpression('look');
    else if(state==='thinking')setExpression('think');
    else if(state==='speaking')setExpression('smile');
    else if(state==='idle'&&!document.querySelector('#dl-chat-launcher .dl-expr-sleep'))setExpression('neutral');
    lastOrbActivity=Date.now();scheduleSleep();
  }
  let idleTimer=null,lastOrbActivity=Date.now();
  function scheduleSleep(){
    clearTimeout(idleTimer);
    idleTimer=setTimeout(()=>{
      if(Date.now()-lastOrbActivity>=60000){setExpression('sleep');setOrbStateClassOnly('idle');}
      else scheduleSleep();
    },60000);
  }
  function setOrbStateClassOnly(state){orbNodes().forEach(el=>{el.classList.remove('dl-state-listening','dl-state-thinking','dl-state-speaking');el.classList.add('dl-state-'+state)})}
  function wakeOrb(){lastOrbActivity=Date.now();setExpression('neutral');setOrbStateClassOnly('idle');scheduleSleep();}
  ['pointerdown','keydown','touchstart'].forEach(evt=>document.addEventListener(evt,()=>{lastOrbActivity=Date.now();if(document.querySelector('#dl-chat-launcher .dl-expr-sleep'))wakeOrb();else scheduleSleep()},{passive:true}));
  document.addEventListener('visibilitychange',()=>{if(!document.hidden)wakeOrb()});
  scheduleSleep();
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
    bubble.classList.add('dl-confirm-result');
    $('dl-chat-send').disabled=true;setStatus('Saving securely…');setOrbState('thinking');
    try{
      const {data:{session}}=await cloudClient.auth.getSession();
      if(!session)throw new Error('Please sign in again.');
      const {data,error}=await cloudClient.functions.invoke('daylight-chat',{body:{confirmed:true,confirmAction:proposal}});
      if(error){let detail='';try{const p=await error.context?.json();detail=p?.error||''}catch{}throw new Error(detail||error.message);}
      if(!data?.saved)throw new Error(data?.error||'The change was not confirmed as saved.');
      bubble.textContent=data.reply||'Saved to your planner.';
      activeMessages.push({role:'assistant',content:bubble.textContent});await persistChat();
      setStatus('Saved · syncing planner');setOrbState('speaking');setExpression('surprise');setTimeout(()=>setOrbState('idle'),1500);
    }catch(err){bubble.classList.add('error');bubble.textContent=err.message;setStatus('Save failed · no success reported');setOrbState('idle');}
    finally{$('dl-chat-send').disabled=false}
  }
  function plannerContext(){
    return {activeSection:typeof active!=='undefined'?active:'Today'};
  }
  function localPlannerSnapshot(){
    const read=(key,fallback)=>{try{return JSON.parse(localStorage.getItem(key) || 'null') ?? fallback}catch{return fallback}};
    return {
      tasks:read('dl_tasks',[]),calendar:read('dl_events',[]),habits:read('dl_habits',[]),
      groceries:read('dl_groceries',[]),notes:read('dl_notes',''),rules:read('dl_rules',[]),
      expenses:read('dl_expenses',[]),latestWeight:read('dl_weight',null),
      activeSection:plannerContext().activeSection,
      // Use the device's local calendar date (not UTC), which matters around midnight in India.
      today:(()=>{const parts=new Intl.DateTimeFormat('en-CA',{timeZone:Intl.DateTimeFormat().resolvedOptions().timeZone||'Asia/Kolkata',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(new Date());const values=Object.fromEntries(parts.map(p=>[p.type,p.value]));return values.year+'-'+values.month+'-'+values.day})()
    };
  }
  async function sendLocal(message,history){
    const snapshot=localPlannerSnapshot();
    const {data:{session}}=await cloudClient.auth.getSession();
    if(!session)throw new Error('Please sign in again.');
    const {data:job,error:insertError}=await cloudClient
      .from('daylight_local_jobs')
      .insert({user_id:session.user.id,prompt:message,context:{snapshot,history:history.slice(-10)},status:'pending'})
      .select('id').single();
    if(insertError)throw new Error('Could not queue this message: '+insertError.message);
    setStatus('Waiting for your laptop’s local AI…');
    const started=Date.now();
    let sawProcessing=false;
    while(Date.now()-started<180000){
      await new Promise(resolve=>setTimeout(resolve,1500));
      const {data:current,error:readError}=await cloudClient
        .from('daylight_local_jobs')
        .select('status,response,error,updated_at')
        .eq('id',job.id).eq('user_id',session.user.id).single();
      if(readError)throw new Error('Could not check the local AI job: '+readError.message);
      if(current.status==='completed'&&current.response)return current.response;
      if(current.status==='failed')throw new Error(current.error||'The laptop agent could not answer.');
      if(current.status==='processing'){sawProcessing=true;setStatus('Your laptop is thinking…');const touched=Date.parse(current.updated_at||'');if(Number.isFinite(touched)&&Date.now()-touched>180000)throw new Error('The local AI worker stopped responding while processing. Restart Ollama and the Daylight local agent on your Windows laptop, then send your message again.');}
      if(current.status==='pending'&&Date.now()-started>30000){
        // Cancel this still-pending row so a later worker startup cannot answer an old retry.
        await cloudClient.from('daylight_local_jobs').update({status:'failed',error:'Request cancelled after waiting 30 seconds for the laptop worker.',updated_at:new Date().toISOString()}).eq('id',job.id).eq('user_id',session.user.id).eq('status','pending');
        throw new Error('Your local AI worker appears to be offline. Start Ollama and run daylight-local-agent.ps1 on your Windows laptop, then send a fresh message.');
      }
    }
    throw new Error(sawProcessing?'The local AI worker did not finish within 3 minutes. Check Ollama on your Windows laptop.':'Your local AI worker appears to be offline. Start Ollama and run daylight-local-agent.ps1 on your Windows laptop.');
  }
  async function send(){
    const input=$('dl-chat-input'),message=input.value.trim();if(!message)return;
    if(typeof cloudClient==='undefined'){setStatus('Planner is still connecting. Please wait a moment.');return}
    const {data:{session}}=await cloudClient.auth.getSession();
    if(!session){setStatus('Please sign in to use Daylight.');return}
    const userId=session.user.id;
    if(activeChatUserId!==userId){await fetchChatList(userId);}
    if(!activeChatId)await createChat();
    activeMessages.push({role:'user',content:message});
    addBubble(message,'user');input.value='';
    const pending=addBubble('Thinking','assistant','dl-thinking');$('dl-chat-send').disabled=true;
    const engine=$('dl-chat-engine').value;
    setStatus(engine==='local'?'Thinking on this laptop…':'Connecting to Gemini free tier…');setOrbState('thinking');
    try{
      await persistChat();
      if(engine==='local'){
        pending.textContent=await sendLocal(message,activeMessages.slice(-12));
      }else{
        const {data:result,error}=await cloudClient.functions.invoke('daylight-chat',{body:{message,history:activeMessages.slice(-12),context:plannerContext()}});
        if(error){
          let detail='';
          try{const payload=await error.context?.json();detail=payload?.error||payload?.message||''}catch{}
          throw new Error(detail||error.message||'The AI service could not respond.');
        }
        pending.textContent=result?.reply||'I could not generate a response.';
        if(result?.actionProposal)showProposal(result.actionProposal);
      }
      activeMessages.push({role:'assistant',content:pending.textContent});await persistChat();
      setStatus('Ready · '+(engine==='local'?'Local AI':'Cloud AI'));setOrbState('speaking');setTimeout(()=>setOrbState('idle'),1600);
    }catch(error){
      pending.classList.add('error');pending.textContent=engine==='local'?'Local AI connection failed: '+error.message:error.message;
      if(!String(error.message||'').includes('changed on another device')){activeMessages.push({role:'assistant',content:pending.textContent});try{await persistChat()}catch(saveError){setStatus('Reply could not sync: '+saveError.message);}}
      setStatus(String(error.message||'').includes('changed on another device')?error.message:(engine==='local'?error.message:'Gemini free service unavailable. No paid fallback is enabled.'));setOrbState('idle');
    }
    finally{$('dl-chat-send').disabled=false}
  }
  $('dl-chat-send').addEventListener('click',send);
  $('dl-chat-input').addEventListener('keydown',e=>{if(e.key==='Enter'&&!e.shiftKey){e.preventDefault();send()}});
  $('dl-chat-clear').addEventListener('click',async()=>{
    if(!activeChatId){activeMessages=[];renderHistory();return;}
    if(!confirm('Clear all messages in this conversation?'))return;
    activeMessages=[];try{await persistChat();renderHistory();setStatus('Conversation cleared · synced');}catch(e){setStatus('Could not clear conversation: '+e.message);}
  });
  $('dl-chat-mic').addEventListener('click',()=>{
    const Speech=window.SpeechRecognition||window.webkitSpeechRecognition;
    if(!Speech){setStatus('Speech recognition is not supported in this browser. Type your message instead.');return}
    const rec=new Speech();rec.lang='en-IN';rec.interimResults=false;setStatus('Listening…');setOrbState('listening');
    rec.onresult=e=>{$('dl-chat-input').value=e.results[0][0].transcript;setStatus('Voice captured. Review and tap Send.');setOrbState('idle')};
    rec.onerror=e=>{setStatus('Voice input unavailable: '+e.error);setOrbState('idle')};rec.onend=()=>setOrbState('idle');rec.start();
  });
  window.addEventListener('storage',e=>{if(e.key&&e.key.startsWith('dl_ai_chat_')&&panel.classList.contains('open'))renderHistory()});
  if(typeof cloudClient!=='undefined'){
    cloudClient.auth.getSession().then(({data})=>{launcher.style.display=data.session?'grid':'none';if(data.session)initChatSync().catch(e=>setStatus('Chat sync unavailable: '+e.message));});
    cloudClient.auth.onAuthStateChange((_event,session)=>{launcher.style.display=session?'grid':'none';if(!session){close();activeChatId=null;activeChatUpdatedAt=null;activeChatUserId=null;activeMessages=[];chatRows=[];if(chatChannel){cloudClient.removeChannel(chatChannel);chatChannel=null;}}else{initChatSync().catch(e=>setStatus('Chat sync unavailable: '+e.message));}});
  } else { launcher.style.display='none'; }
})();
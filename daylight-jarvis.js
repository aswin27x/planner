(()=>{
  'use strict';
  const $=id=>document.getElementById(id);
  const Speech=window.SpeechRecognition||window.webkitSpeechRecognition;
  const mic=$('dl-chat-mic');
  if(!mic)return;
  const open=document.createElement('button');
  open.type='button';open.textContent='◉ Jarvis';open.setAttribute('aria-label','Open hands-free mode');
  mic.after(open);
  const style=document.createElement('style');
  style.textContent='#dlj{position:fixed;inset:0;z-index:100000;display:none;flex-direction:column;align-items:center;justify-content:center;gap:18px;padding:24px;background:#2b211d;color:#f5ecdf;text-align:center}#dlj.on{display:flex}#dlj-orb{width:150px;height:150px;border-radius:50%;border:0;background:radial-gradient(circle at 35% 30%,#f3dcc0,#a9573f 55%,#5a241c);animation:dlj 4s ease-in-out infinite}#dlj[data-s=listening] #dlj-orb{animation-duration:1.4s}#dlj[data-s=thinking] #dlj-orb{animation-duration:.7s}#dlj[data-s=speaking] #dlj-orb{animation-duration:1s}@keyframes dlj{50%{transform:scale(1.09)}}#dlj-cap{max-width:560px;max-height:32vh;overflow:auto;line-height:1.5}#dlj button.b{padding:10px 18px;border-radius:999px;border:1px solid #8a6f5f;background:none;color:inherit}@media(prefers-reduced-motion:reduce){#dlj-orb{animation:none}}';
  document.head.append(style);
  const ui=document.createElement('div');
  ui.id='dlj';ui.setAttribute('role','dialog');ui.setAttribute('aria-label','Hands-free mode');
  ui.innerHTML='<button id="dlj-orb" type="button" aria-label="Talk now"></button><strong id="dlj-state"></strong><div id="dlj-cap" aria-live="polite"></div><div><button class="b" id="dlj-brief" type="button">Brief me</button> <button class="b" id="dlj-close" type="button">Back to chat</button></div>';
  document.body.append(ui);
  let rec=null,active=false,armed=false,busy=false;
  const state=(s,label)=>{ui.dataset.s=s;$('dlj-state').textContent=label};
  const stopRec=()=>{if(rec){rec.onend=null;rec.abort();rec=null}};
  function listen(){
    stopRec();
    if(!active||busy||document.hidden)return;
    if(!Speech){state('idle','Voice input is not supported in this browser');return}
    rec=new Speech();rec.lang='en-IN';rec.interimResults=false;
    state(armed?'listening':'idle',armed?'Listening…':'Say "Jarvis" or tap the orb');
    rec.onresult=e=>{
      const heard=e.results[e.results.length-1][0].transcript.trim();
      const wake=heard.match(/\b(jarvis|daylight)\b[,.!?]?\s*(.*)$/i);
      if(armed)ask(wake?wake[2]||heard:heard);
      else if(wake){if(wake[2])ask(wake[2]);else{armed=true;state('listening','Listening…')}}
    };
    rec.onerror=e=>{if(e.error==='not-allowed'||e.error==='service-not-allowed'){active=false;state('idle','Allow the microphone, then open Jarvis again')}};
    rec.onend=()=>{rec=null;setTimeout(()=>{if(!rec)listen()},400)};
    try{rec.start()}catch{}
  }
  const wait=ms=>new Promise(r=>setTimeout(r,ms));
  async function ask(text){
    const send=$('dl-chat-send'),input=$('dl-chat-input');
    if(busy||send.disabled||!text)return;
    busy=true;armed=false;stopRec();
    state('thinking','Thinking…');$('dlj-cap').textContent='You: '+text;
    const voice=$('dl-chat-voice');
    if(voice.getAttribute('aria-pressed')!=='true')voice.click();
    input.value=text;send.click();
    while(send.disabled&&active)await wait(250);
    const last=$('dl-chat-messages').lastElementChild;
    $('dlj-cap').textContent=last?(last.querySelector('.dl-chat-msg')||last).textContent:'';
    await wait(500);
    while(window.speechSynthesis?.speaking&&active){state('speaking','Speaking…');await wait(300)}
    busy=false;
    const proposal=[...$('dl-chat-messages').parentElement.querySelectorAll('button')].some(b=>/confirm/i.test(b.textContent)&&b.offsetParent);
    if(proposal)return close();
    listen();
  }
  function close(){active=false;armed=false;stopRec();window.speechSynthesis?.cancel();ui.classList.remove('on')}
  open.addEventListener('click',()=>{active=true;armed=false;ui.classList.add('on');$('dlj-cap').textContent='';listen()});
  $('dlj-close').addEventListener('click',close);
  $('dlj-orb').addEventListener('click',()=>{window.speechSynthesis?.cancel();if(!busy){armed=true;listen()}});
  $('dlj-brief').addEventListener('click',()=>ask('Give me a short spoken briefing for today: my tasks, anything overdue, my schedule, and what to do first.'));
  document.addEventListener('visibilitychange',()=>{if(!document.hidden&&active)listen();else stopRec()});
})();

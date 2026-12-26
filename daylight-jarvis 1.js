(()=>{
  'use strict';
  const $=id=>document.getElementById(id);
  const Speech=window.SpeechRecognition||window.webkitSpeechRecognition;
  const mic=$('dl-chat-mic');
  if(!mic)return;
  const style=document.createElement('style');
  style.textContent='#dlj{position:fixed;inset:0;z-index:100000;display:none;flex-direction:column;align-items:center;justify-content:center;gap:14px;padding:20px;background:#1f1815;color:#f5ecdf;text-align:center}#dlj.on{display:flex}#dlj canvas{width:min(320px,80vw);aspect-ratio:1;cursor:pointer}#dlj-cap{max-width:560px;max-height:28vh;overflow:auto;line-height:1.5}#dlj button{padding:10px 16px;border-radius:999px;border:1px solid #8a6f5f;background:none;color:inherit;margin:3px}';
  document.head.append(style);
  const open=document.createElement('button');
  open.type='button';open.textContent='◉ Jarvis';mic.after(open);
  const ui=document.createElement('div');
  ui.id='dlj';ui.setAttribute('role','dialog');ui.setAttribute('aria-label','Jarvis');
  ui.innerHTML='<canvas width="640" height="640" aria-label="Tap to talk"></canvas><strong id="dlj-state"></strong><div id="dlj-cap" aria-live="polite"></div><div><button id="dlj-hands" type="button"></button><button id="dlj-brief" type="button">Brief me</button><button id="dlj-close" type="button">Close</button></div>';
  document.body.append(ui);
  const canvas=ui.querySelector('canvas'),g=canvas.getContext('2d');
  let rec=null,busy=false,mode='idle',armedUntil=0,pauseUntil=0,blocked=false,pulse=0,level=0,analyser=null,samples=null,frame=0;
  let hands=localStorage.getItem('dlj_hands')!=='0';
  const shown=()=>ui.classList.contains('on');
  const talking=()=>!!window.speechSynthesis?.speaking;
  const wait=ms=>new Promise(r=>setTimeout(r,ms));
  const state=(m,label)=>{mode=m;$('dlj-state').textContent=label};
  const caption=t=>{$('dlj-cap').textContent=t};
  const rest=()=>state('idle',hands?'Say "Hey Jarvis"':'Tap the orb to talk');
  const arm=()=>{armedUntil=Date.now()+10000;state('listening','Listening…')};

  const N=700,dots=Array.from({length:N},(_,i)=>{const y=1-2*(i+.5)/N,r=Math.sqrt(1-y*y),a=i*2.39996;return[Math.cos(a)*r,y,Math.sin(a)*r]});
  function draw(t){
    if(!shown()){frame=0;return}
    const s=t/1000;let target=.04;
    if(analyser&&mode==='listening'){analyser.getByteTimeDomainData(samples);let sum=0;for(const v of samples)sum+=(v-128)**2;target=Math.min(1,Math.sqrt(sum/samples.length)/30)}
    if(talking())target=.35+.35*Math.abs(Math.sin(s*9)*Math.sin(s*3.7));
    pulse*=.93;level+=(Math.max(target,pulse)-level)*.25;
    const spin=s*(mode==='thinking'?1.8:.35),cos=Math.cos(spin),sin=Math.sin(spin);
    g.clearRect(0,0,640,640);
    g.fillStyle=mode==='listening'?'#f3dcc0':talking()?'#e8a06f':'#c27a5c';
    for(const[x,y,z]of dots){
      const wave=1+level*.35*Math.sin(x*5+s*6)*Math.cos(y*4-s*5)+level*.12;
      const X=x*cos+z*sin,Z=z*cos-x*sin,d=(Z+2)/3;
      g.globalAlpha=.25+.75*d;g.beginPath();g.arc(320+X*220*wave,320+y*220*wave,1.2+2.6*d,0,7);g.fill();
    }
    g.globalAlpha=1;frame=requestAnimationFrame(draw);
  }
  function show(){ui.classList.add('on');blocked=false;caption('');rest();if(!frame)frame=requestAnimationFrame(draw)}
  function hide(){ui.classList.remove('on');armedUntil=0;window.speechSynthesis?.cancel();if(!hands)stopRec()}
  function stopRec(){if(rec){const r=rec;rec=null;r.onresult=r.onend=null;r.abort()}}
  let queue=[];
  function say(text){
    const synth=window.speechSynthesis;
    if(!synth){caption(text+' (This browser cannot speak.)');return}
    stopRec();synth.cancel();pauseUntil=Date.now()+600;
    const parts=String(text).replace(/[*_#>]/g,' ').match(/[^.!?\n]{1,180}[.!?\n]*/g)||[];
    setTimeout(()=>{
      const voices=synth.getVoices(),english=voices.filter(v=>/^en/i.test(v.lang));
      const voice=english.find(v=>v.localService&&/IN$/i.test(v.lang))||english.find(v=>v.localService)||english[0];
      queue=parts.map(part=>{
        const u=new SpeechSynthesisUtterance(part);
        if(voice){u.voice=voice;u.lang=voice.lang}else u.lang='en-IN';
        u.onerror=e=>{if(!/interrupted|canceled/.test(e.error))caption('Voice error: '+e.error)};
        synth.speak(u);return u;
      });
      synth.resume();
    },150);
  }
  function listen(){
    if(rec||busy||blocked||!Speech||document.hidden||talking()||Date.now()<pauseUntil||!(hands||shown()))return;
    const r=new Speech();r.lang='en-IN';r.interimResults=true;r.continuous=true;
    r.onresult=e=>{
      const result=e.results[e.results.length-1],heard=result[0].transcript.trim();
      const wake=heard.match(/\b(jarvis|jarwis|jervis|jarves|jar vis|daylight|hey travis)\b[,.!?]?\s*(.*)$/i);
      const armed=Date.now()<armedUntil;
      if(!armed&&!wake){if(shown()&&result.isFinal)caption('I heard: '+heard);return}
      pulse=.8;if(shown())caption(heard);
      if(!result.isFinal)return;
      stopRec();
      const text=(wake?wake[2]:heard).trim();
      if(!shown())show();
      if(!text){arm();say('Yes, Aswin. Tell me.');return}
      handle(text);
    };
    r.onerror=e=>{if(e.error==='network'){blocked=true;state('idle','Voice input is blocked or offline. Brave blocks it: use Chrome or Edge.')}if(e.error==='not-allowed'||e.error==='service-not-allowed'){blocked=true;state('idle','Allow the microphone, then tap the orb')}};
    r.onend=()=>{if(rec===r)rec=null};
    rec=r;try{r.start()}catch{rec=null}
  }
  const card=()=>$('dl-chat-messages').querySelector('.dl-chat-proposal');
  const lastText=()=>[...$('dl-chat-messages').querySelectorAll('.dl-chat-msg')].pop()?.textContent||'';
  const read=(k,f)=>{try{return JSON.parse(localStorage.getItem(k))??f}catch{return f}};
  const write=(k,v)=>localStorage.setItem(k,JSON.stringify(v));
  const day=()=>new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Kolkata'}).format(new Date());
  function parseReminder(text,now=Date.now()){
    const t=text.replace(/\b([ap])\.\s?m\.?/gi,'$1m').replace(/[.!?]+$/,'');
    if(!/\bremind me\b/i.test(t))return null;
    let due,m=t.match(/\bin (\d+|a|an|one) (minute|min|hour)s?\b/i);
    if(m)due=now+(Number(m[1])||1)*(/^h/i.test(m[2])?3600000:60000);
    else{
      m=t.match(/\bat (\d{1,2})(?:[: ](\d{2}))? ?(am|pm)\b/i);
      if(!m||+m[1]<1||+m[1]>12||+(m[2]||0)>59)return{};
      const d=new Date(now);d.setHours(+m[1]%12+(/pm/i.test(m[3])?12:0),+(m[2]||0),0,0);
      if(d.getTime()<=now)d.setDate(d.getDate()+1);
      due=d.getTime();
    }
    const what=t.replace(m[0],'').replace(/^.*?\bremind me\b/i,'').replace(/^\s*(to|about)\s+/i,'').replace(/\s+/g,' ').trim();
    return{due,what:what||'your reminder'};
  }
  function remind(text){
    const r=parseReminder(text);
    if(!r)return false;
    if(!r.due){const help='Say: remind me in 10 minutes, or remind me at 5 30 PM.';caption(help);say(help);arm();return true}
    write('dlj_reminders',[...read('dlj_reminders',[]),r]);
    const when=new Date(r.due).toLocaleString('en-IN',{weekday:'short',hour:'numeric',minute:'2-digit'});
    const reply='Okay. I will remind you to '+r.what+' on '+when+'.';
    caption(reply);say(reply);return true;
  }
  function checkReminders(){
    if(busy||talking()||document.hidden)return;
    const all=read('dlj_reminders',[]),i=all.findIndex(r=>r.due<=Date.now());
    if(i<0)return;
    const[r]=all.splice(i,1);write('dlj_reminders',all);
    show();const line='Aswin, reminder: '+r.what+'.';caption(line);say(line);
  }
  function greet(e){
    const today=day();
    if(localStorage.getItem('dlj_greeted')===today||e.target.closest('input,textarea,select,#dlj,#dl-chat-mic'))return;
    localStorage.setItem('dlj_greeted',today);
    const rank={high:0,normal:1,low:2};
    const due=read('dl_tasks',[]).filter(t=>!t.done&&(!t.dueDate||t.dueDate<=today))
      .sort((a,b)=>(a.dueDate||'9').localeCompare(b.dueDate||'9')||rank[a.priority||'normal']-rank[b.priority||'normal']).slice(0,3);
    const line='Hello Aswin. '+(due.length?'Your top tasks: '+due.map((t,i)=>(i+1)+', '+t.t).join('. ')+'.':'You have no pending tasks for today.');
    say(line);
  }
  document.addEventListener('click',greet);
  async function handle(text){
    if(busy)return;
    stopRec();armedUntil=0;
    if(/^(stop|bye|close|go to sleep|sleep)\b/i.test(text))return hide();
    if(remind(text))return;
    const pending=card();
    if(pending&&/^(no|cancel|don'?t)\b/i.test(text)){pending.querySelector('.cancel').click();say('Cancelled.');caption('No changes made.');arm();return}
    const yes=pending&&/^(yes|yeah|confirm|save|ok|okay)\b/i.test(text);
    const send=$('dl-chat-send');
    if(send.disabled)return;
    busy=true;state('thinking',yes?'Saving…':'Thinking…');caption('You: '+text);
    const voice=$('dl-chat-voice');
    if(voice.getAttribute('aria-pressed')==='true')voice.click();
    if(yes)pending.querySelector('button').click();
    else{pending?.querySelector('.cancel').click();$('dl-chat-input').value=text;send.click()}
    await wait(100);
    while(send.disabled)await wait(250);
    caption(lastText());
    if(!card()){say(lastText());await wait(600)}
    while(talking()){state('speaking','Speaking…');await wait(300)}
    const next=card();
    if(next&&shown()){
      const detail=next.querySelector('div').textContent;
      caption(detail);say(detail+'. Should I save it? Say yes or no.');
      await wait(300);while(talking())await wait(300);
    }
    busy=false;
    if(shown())arm();
  }
  const hand=()=>{$('dlj-hands').textContent=hands?'Hands-free: on':'Hands-free: off'};
  $('dlj-hands').addEventListener('click',()=>{hands=!hands;localStorage.setItem('dlj_hands',hands?'1':'0');hand();if(mode==='idle')rest()});
  open.addEventListener('click',()=>{show();arm()});
  canvas.addEventListener('click',()=>{window.speechSynthesis?.cancel();blocked=false;pauseUntil=0;if(!busy)arm()});
  $('dlj-close').addEventListener('click',hide);
  $('dlj-brief').addEventListener('click',()=>handle('Give me a short spoken briefing for today: my tasks, anything overdue, my schedule, and what to do first.'));
  mic.addEventListener('click',()=>{pauseUntil=Date.now()+10000;stopRec()},true);
  document.addEventListener('visibilitychange',()=>{if(document.hidden)stopRec();else if(shown()&&!frame)frame=requestAnimationFrame(draw)});
  setInterval(()=>{
    if(talking()&&mode==='listening')armedUntil=Date.now()+10000;
    checkReminders();
    if(talking())stopRec();else listen();
    if(mode==='listening'&&!busy&&!talking()&&Date.now()>armedUntil)rest();
  },700);
  hand();
})();

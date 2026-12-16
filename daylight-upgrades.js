/* Daylight upgrades v6. Loaded from index.html after the main script. */
(()=>{
const $=id=>document.getElementById(id),O=a=>a.map(v=>[v,v]);
const REP=[['','No repeat'],['daily','Daily'],['weekly','Weekly'],['monthly','Monthly']];
cloudKeys.push('dl_task_day');
let lastDay=load('dl_task_day',''),prevActive=null;
const evOn=d=>events.filter(e=>e.date===d).sort((a,b)=>(a.time||'').localeCompare(b.time||''));
const vis=x=>(!x.dueDate||x.dueDate===key);
const evLine=e=>`<div class="listitem"><span><b>${esc(e.time||'All day')}</b> · ${esc(e.title)}</span><button type="button" class="secondary row-action" onclick="editEvent(${events.indexOf(e)})">Edit</button></div>`;

const st=document.createElement('style');st.textContent=`
.dlm{position:fixed;inset:0;background:#0007;display:grid;place-items:center;z-index:99;padding:14px}
.dlm>div{background:#fffdf9;color:#2b2622;border-radius:18px;padding:18px;width:min(420px,100%);max-height:90vh;overflow:auto}
.dlm label{display:block;font-size:11px;opacity:.65;margin:10px 0 4px}.dlm .field{width:100%}
.dlm .row{display:flex;gap:8px;margin-top:16px;justify-content:flex-end}
.chip{display:block;font-size:10px;background:#f1ebe2;border-radius:7px;padding:3px 5px;margin-top:3px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;text-align:left}
.chip.t{background:#e3eadc}.over{color:#a4503f}
.money-head{display:flex;justify-content:space-between;align-items:flex-end;gap:12px;flex-wrap:wrap}
.money-tx-actions{display:flex;gap:6px;align-items:center;flex-wrap:wrap;justify-content:flex-end}
nav{position:sticky;top:0;z-index:50;padding-top:calc(6px + env(safe-area-inset-top));padding-bottom:6px;background:rgba(250,246,240,.92);-webkit-backdrop-filter:blur(10px);backdrop-filter:blur(10px)}
.app{padding-bottom:96px}
@keyframes dlUp{from{opacity:0;transform:translateY(12px)}to{opacity:1;transform:none}}
@keyframes dlPop{from{opacity:0;transform:scale(.94)}to{opacity:1;transform:none}}
@keyframes dlFade{from{opacity:0}to{opacity:1}}
#view.dl-enter>*{animation:dlUp .4s cubic-bezier(.2,.8,.2,1) both}
#view.dl-enter>*:nth-child(2){animation-delay:.06s}#view.dl-enter>*:nth-child(3){animation-delay:.12s}#view.dl-enter>*:nth-child(4){animation-delay:.18s}#view.dl-enter>*:nth-child(n+5){animation-delay:.24s}
.dlm{animation:dlFade .18s ease}.dlm>div{animation:dlPop .24s cubic-bezier(.2,.9,.3,1.1)}
.card{transition:transform .2s ease,box-shadow .2s ease}.card:hover{transform:translateY(-2px)}
button{transition:transform .12s ease,background-color .2s ease,opacity .2s ease}button:active{transform:scale(.96)}
.task{transition:opacity .3s ease}.task.done{opacity:.6}
.calday{transition:background-color .2s ease,transform .15s ease}.calday:active{transform:scale(.95)}
@media(prefers-reduced-motion:reduce){*,*::before,*::after{animation:none!important;transition:none!important}}`;
document.head.appendChild(st);

function modal(title,fields,onSave,onDel){
 const o=document.createElement('div');o.className='dlm';
 const f=fields.map(x=>`<label>${x.l}</label>`+(x.o?`<select class="field" id="m_${x.k}">${x.o.map(v=>`<option value="${esc(String(v[0]))}" ${v[0]==x.v?'selected':''}>${esc(String(v[1]))}</option>`).join('')}</select>`:`<input class="field" id="m_${x.k}" type="${x.t||'text'}" value="${esc(String(x.v??''))}">`)).join('');
 o.innerHTML=`<div><h3 style="font:500 20px Georgia,serif;margin:0">${title}</h3>${f}<div class="row">${onDel?'<button type="button" class="secondary" id="m_del">Delete</button>':''}<button type="button" class="secondary" id="m_x">Cancel</button><button type="button" class="primary" id="m_ok">Save</button></div></div>`;
 document.body.appendChild(o);const close=()=>o.remove();
 o.querySelector('#m_x').onclick=close;o.onclick=e=>{if(e.target===o)close()};
 o.querySelector('#m_ok').onclick=()=>{const r={};fields.forEach(x=>r[x.k]=o.querySelector('#m_'+x.k).value);if(onSave(r)!==false)close()};
 if(onDel)o.querySelector('#m_del').onclick=()=>{if(confirm('Delete this?')){onDel();close()}};
 const first=o.querySelector('input,select');first&&first.focus();
}
const taskFields=t=>[{k:'t',l:'Task',v:t.t},{k:'d',l:'Due date',t:'date',v:t.dueDate||''},{k:'c',l:'Category',v:t.cat||'Personal',o:O(['Personal','Business','Health'])},{k:'p',l:'Priority',v:t.priority||'normal',o:[['normal','Normal'],['high','High'],['low','Low']]},{k:'r',l:'Repeat',v:t.repeat||'',o:REP}];
const taskApply=(t,r)=>{if(!r.t.trim())return false;if(r.r&&!r.d)r.d=key;Object.assign(t,{t:r.t.trim(),dueDate:r.d,cat:r.c,priority:r.p,repeat:r.r})};

function rollover(){
 const oldDay=/^\d{4}-\d{2}-\d{2}$/.test(lastDay)&&lastDay!==key?lastDay:(/^\d{4}-\d{2}-\d{2}$/.test(habitDay)&&habitDay!==key?habitDay:'');
 if(lastDay===key&&habitDay===key)return;
 if(oldDay){
  window.DaylightDailyProgress.rolloverDay(habits,completionByDate,oldDay,key);
  save('dl_completion_by_date',completionByDate);
  save(store.habits,habits);
 }
 habitDay=key;save('dl_habit_day',habitDay);
 tasks.forEach(t=>{
  if(!t.repeat)return;
  const scheduledDate=t.dueDate||lastDay||key,wasDone=taskIsDone(t,scheduledDate);
  if(t.repeat==='daily'&&!wasDone){t.dueDate=key;return}
  if(!wasDone)return;
  let d=scheduledDate;
  do{const x=new Date(d+'T12:00:00');t.repeat==='daily'?x.setDate(x.getDate()+1):t.repeat==='weekly'?x.setDate(x.getDate()+7):x.setMonth(x.getMonth()+1);d=iso(x)}while(d<key);
  t.dueDate=d;
 });
 lastDay=key;save('dl_task_day',lastDay);save(store.tasks,tasks);
}

const agenda=()=>{const ev=evOn(key),tm=new Date();tm.setDate(tm.getDate()+1);const nx=evOn(iso(tm)),od=tasks.filter(t=>t.dueDate&&t.dueDate<key&&!taskIsDone(t,t.dueDate)).length;
 return `<section class="card"><div class="cardhead"><h3>Today’s schedule</h3><button type="button" class="secondary" onclick="evModal(-1,'${key}')">+ Event</button></div>${ev.map(evLine).join('')||'<p class="sub">No events today.</p>'}${od?`<p class="sub over" style="margin:10px 0 0">${od} overdue task${od>1?'s':''}. Finish or reschedule ${od>1?'them':'it'}.</p>`:''}<p class="tiny" style="margin:10px 0 0">Tomorrow: ${nx.length?nx.map(e=>esc((e.time?e.time+' ':'')+e.title)).join(', '):'nothing planned yet'}</p></section>`};

const _ap=window.applyPlannerData,_today=window.todayView;
Object.assign(window,{
 modal,evModal(i,date){const e=i>=0?events[i]:{title:'',date,time:''};
  modal(i>=0?'Edit event':'New event',[{k:'title',l:'Title',v:e.title},{k:'date',l:'Date',t:'date',v:e.date},{k:'time',l:'Time (optional)',t:'time',v:e.time||''}],
  r=>{if(!r.title.trim()||!r.date)return false;const n={title:r.title.trim(),date:r.date,time:r.time,rem:undefined};if(i>=0)Object.assign(e,n);else events.push(n);save(store.events,events);render()},
  i>=0?()=>{events.splice(i,1);save(store.events,events);render()}:null)},
 editEvent(i){evModal(i)},
 editTask(i){const t=tasks[i];if(t)modal('Edit task',taskFields(t),r=>{if(taskApply(t,r)===false)return false;save(store.tasks,tasks);render()})},
 newTask(date){const t={id:newTaskId(),t:'',done:false,dueDate:date||''};modal('New task',taskFields(t),r=>{if(taskApply(t,r)===false)return false;tasks.push(t);save(store.tasks,tasks);render()})},
 taskToggle(i){const t=tasks[i];if(!t)return;const date=t.dueDate||key,record=dayRecord(date),at=record.tasks.indexOf(t.id);if(at>=0)record.tasks.splice(at,1);else record.tasks.push(t.id);save('dl_completion_by_date',completionByDate);render()},
 taskRows(arr){return arr.map(x=>{const i=tasks.indexOf(x),date=x.dueDate||key,done=taskIsDone(x,date),ov=x.dueDate&&x.dueDate<key&&!taskIsDone(x,x.dueDate);
  return `<div class="task ${done?'done':''}"><input type="checkbox" ${done?'checked':''} onchange="taskToggle(${i})"><span>${x.priority==='high'?'● ':''}${esc(x.t)}${x.repeat?' ↻':''}</span><small class="${ov?'over':''}">${x.dueDate?(ov?'Overdue · ':'')+x.dueDate.slice(5):esc(x.cat||'')}</small><button type="button" class="secondary row-action" onclick="editTask(${i})">Edit</button><button type="button" class="secondary row-action" onclick="deleteTask(${i})">×</button></div>`}).join('')},
 taskCard(title,cat='Personal'){const arr=tasks.filter(x=>(cat==='All'||x.cat===cat)&&(active!=='Today'||vis(x))),done=arr.filter(x=>taskIsDone(x,x.dueDate||key)).length;
  return `<section class="card"><div class="cardhead"><h3>${title}</h3><span class="pill">${done}/${arr.length} done</span></div>${taskRows(arr)}<div class="addrow"><input id="new${cat}" placeholder="Add a task…" onkeydown="if(event.key==='Enter')addTask('new${cat}','${cat}')"><button type="button" class="add" onclick="addTask('new${cat}','${cat}')">+</button></div></section>`},
 pct(){return todayProgress().percent},
 todayView(){return _today().replace('<div class="today-topgrid">',agenda()+'<div class="today-topgrid">')},
 upcomingEvents(){const u=events.filter(e=>e.date>=key).sort((a,b)=>(a.date+(a.time||'')).localeCompare(b.date+(b.time||''))).slice(0,4);
  return u.map(e=>`<div class="listitem"><span>${esc(e.title)}</span><span class="event-date">${new Date(e.date+'T12:00:00').toLocaleDateString('en-IN',{weekday:'short',day:'numeric',month:'short'})}${e.time?' · '+e.time:''}</span></div>`).join('')||'<p class="sub">No upcoming events.</p>'},
 notebookView(){return `<h2 class="sectiontitle">Notebook</h2><p class="sectiondesc">Quick thoughts and reminders. Use Notes for your saved ideas.</p><section class="card"><div class="cardhead"><h3>Quick notes</h3><span class="pill">Auto-saves</span></div><textarea class="field note" id="notes" placeholder="Quick thoughts, reminders…">${esc(notes)}</textarea><div class="tiny" id="noteStatus" style="margin-top:8px">Saved</div></section>`},
 moneyEditTransaction(i){const x=expenses[i];if(!x)return;
  modal('Edit transaction',[{k:'type',l:'Type',v:x.type,o:O(['Expense','Income'])},{k:'amount',l:'Amount (₹)',t:'number',v:x.amount},{k:'desc',l:'Description',v:x.desc||''},{k:'category',l:'Category',v:x.category||'',o:[['','Uncategorised'],...moneyCategories.map(c=>[c.name,c.name])]},{k:'date',l:'Date',t:'date',v:x.date||key},{k:'acc',l:'Account',v:x.accountId||'',o:[['','None'],...moneyAccounts.map(a=>[a.id,a.name])]}],
  r=>{const a=Number(r.amount);if(!(a>0)||!r.date)return false;const ac=moneyAccounts.find(z=>z.id===r.acc);Object.assign(x,{type:r.type,amount:a,desc:r.desc.trim(),category:r.category,date:r.date,accountId:r.acc||null,accountName:ac?ac.name:null});save(store.expenses,expenses);render()})},
 weekEvents(){getWeekDates().forEach((d,i)=>{const col=document.querySelectorAll('.weekcol')[i],h=col&&col.querySelector('.weekcolhead'),ev=evOn(iso(d));
  if(h&&ev.length)h.insertAdjacentHTML('afterend',ev.map(e=>`<span class="chip" style="cursor:pointer" onclick="editEvent(${events.indexOf(e)})">${esc((e.time?e.time+' ':'')+e.title)}</span>`).join(''))})},
 exportData(){const b=new Blob([JSON.stringify(currentPlannerData(),null,2)],{type:'application/json'}),a=document.createElement('a');a.href=URL.createObjectURL(b);a.download='daylight-backup-'+key+'.json';a.click()},
 importData(){const i=document.createElement('input');i.type='file';i.accept='.json';i.onchange=async()=>{try{const d=JSON.parse(await i.files[0].text());if(!confirm('Replace everything with this backup?'))return;applyPlannerData(d);scheduleCloudSave();nav();render()}catch(e){alert('That is not a valid backup file.')}};i.click()},
 applyPlannerData(d){_ap(d);lastDay=load('dl_task_day','')},
 render(){if(typeof refreshDayContext==='function')refreshDayContext();rollover();
  const map={Today:todayView,Week:weekView,Work:workView,Calendar:calendarView,Groceries:groceriesView,'Self-care':selfcareView,Fitness:fitnessView,Notebook:notebookView,Notes:notesView,Money:moneyView,Rules:rulesView};
  const vw=$('view'),changed=active!==prevActive;prevActive=active;
  vw.innerHTML=(map[active]||todayView)();
  vw.classList.remove('dl-enter');if(changed){void vw.offsetWidth;vw.classList.add('dl-enter')}
  if(active==='Money'){const b=$('moneySaveButton');b&&b.addEventListener('click',addMoney);showSubscriptionReminders()}
  if(active==='Notebook')$('notes').addEventListener('input',e=>{notes=e.target.value;save(store.notes,notes);$('noteStatus').textContent='Saved just now'});
  if(active==='Notes'){
   vw.onclick=e=>{const button=e.target.closest('[data-note-action]');if(!button)return;const id=button.dataset.noteId;switch(button.dataset.noteAction){case 'new':createIdeaNote();break;case 'open':openIdeaNote(id);break;case 'back':selectedIdeaNoteId=null;render();break;case 'pin':toggleIdeaNotePin(id);break;case 'delete':if(confirm('Delete this note? This cannot be undone.')){ideaNotes=ideaNotes.filter(n=>n.id!==id);selectedIdeaNoteId=null;save('dl_idea_notes',ideaNotes);render()}break;}};
   const ti=$('ideaTitle'),co=$('ideaContent');ti&&ti.addEventListener('input',e=>updateIdeaNote('title',e.target.value));co&&co.addEventListener('input',e=>updateIdeaNote('content',e.target.value));
  }
  if(active==='Rules')$('customRules').innerHTML=rules.map(x=>`<div class="listitem">${esc(x)}</div>`).join('');
  if(active==='Week')weekEvents()}
});

/* Reminders for timed events (works while the app is open) */
setInterval(()=>{if(!('Notification' in window)||Notification.permission!=='granted')return;const n=new Date();
 evOn(key).forEach(e=>{if(!e.time||e.rem===key)return;const m=(new Date(key+'T'+e.time)-n)/6e4;if(m>0&&m<=10){e.rem=key;save(store.events,events);new Notification('Daylight: '+e.title,{body:'Starts at '+e.time})}})},3e4);

/* Pull latest data when you come back to the tab; reload at a new day */
document.addEventListener('visibilitychange',async()=>{if(document.hidden)return;
 if(indiaDateKey(new Date())!==key){refreshDayContext();render();return}
 const s=$('cloudStatus');if(!cloudUser||!s||!/synced/i.test(s.textContent))return;
 const{data:r}=await cloudClient.from('planner_data').select('data').eq('user_id',cloudUser.id).maybeSingle();
 if(r&&r.data&&JSON.stringify(r.data)!==lastCloudJson){applyPlannerData(r.data);lastCloudJson=JSON.stringify(r.data);nav();render()}});

/* Extra buttons: reminders, backup */
const foot=document.querySelector('.foot')||document.body;
foot.insertAdjacentHTML('beforeend','<div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:10px"><button type="button" class="secondary" onclick="Notification.requestPermission().then(p=>alert(p===\'granted\'?\'Reminders on. They show while the app is open.\':\'Reminders are blocked in your browser settings.\'))">🔔 Enable reminders</button><button type="button" class="secondary" onclick="exportData()">Export backup</button><button type="button" class="secondary" onclick="importData()">Import backup</button></div>');

/* Forgot password */
const am=$('authMessage');
if(am){am.insertAdjacentHTML('beforebegin','<button type="button" class="secondary" id="forgot" style="margin-top:10px">Forgot password?</button>');
 $('forgot').onclick=async()=>{const e=($('authEmail')||{}).value;if(!e||!e.trim()){am.textContent='Type your email first.';return}
  const{error}=await cloudClient.auth.resetPasswordForEmail(e.trim(),{redirectTo:location.origin+location.pathname});am.textContent=error?error.message:'Reset link sent. Check your email.'}}
cloudClient.auth.onAuthStateChange(ev=>{if(ev==='PASSWORD_RECOVERY')modal('Set a new password',[{k:'p',l:'New password (at least 6 characters)',t:'password',v:''}],r=>{if(r.p.length<6)return false;cloudClient.auth.updateUser({password:r.p}).then(x=>alert(x.error?x.error.message:'Password updated.'))})});

/* Work tab: daily business numbers. Fitness tab: weight history. Both sync with the same cloud row. */
cloudKeys.push('dl_biz','dl_wlog');
let biz=load('dl_biz',{}),wlog=load('dl_wlog',[]),bizDate=key;
const CH=['Flipkart','Amazon','Meesho','Website'],inr=n=>'₹'+Math.round(n).toLocaleString('en-IN');
const wk0=new Date();wk0.setDate(wk0.getDate()-((wk0.getDay()+6)%7));
const sumBiz=from=>{let o=0,s=0,a=0,ig=0;Object.entries(biz).forEach(([d,v])=>{if(d<from||d>key)return;CH.forEach(c=>{o+=+((v[c]||{}).o||0);s+=+((v[c]||{}).s||0)});a+=+(v.ads||0);if(v.ig)ig++});return{o,s,a,ig}};
const igStreak=()=>{let n=0,d=new Date();if(!(biz[key]||{}).ig)d.setDate(d.getDate()-1);while((biz[iso(d)]||{}).ig){n++;d.setDate(d.getDate()-1)}return n};
const _work=window.workView,_fit=window.fitnessView;
Object.assign(window,{
 workView(){const v=biz[bizDate]||{},line=(l,x)=>`<div class="listitem"><span>${l}</span><span>${x.o} orders · ${inr(x.s)} sales · ${inr(x.a)} ads${x.a?` · ${(x.s/x.a).toFixed(1)}× return`:''} · ${x.ig} posts</span></div>`;
  return _work()+`<section class="card" style="margin-top:14px"><div class="cardhead"><h3>Daily numbers</h3><input class="field" type="date" value="${bizDate}" max="${key}" onchange="setBizDate(this.value)" style="width:auto"></div>${CH.map(c=>`<div class="listitem"><b>${c}</b><span><input class="field" style="width:76px" type="number" min="0" id="b_${c}_o" placeholder="Orders" value="${(v[c]||{}).o??''}"> <input class="field" style="width:96px" type="number" min="0" id="b_${c}_s" placeholder="₹ sales" value="${(v[c]||{}).s??''}"></span></div>`).join('')}<div class="listitem"><b>Ad spend</b><input class="field" style="width:96px" type="number" min="0" id="b_ads" placeholder="₹" value="${v.ads??''}"></div><div class="task"><input type="checkbox" id="b_ig" ${v.ig?'checked':''}><span>Posted on Instagram${igStreak()?` <small>🔥 ${igStreak()} days</small>`:''}</span></div><button type="button" class="primary" style="margin-top:10px" onclick="bizSave()">Save numbers</button><div style="margin-top:14px">${line('This week',sumBiz(iso(wk0)))}${line('This month',sumBiz(key.slice(0,8)+'01'))}</div></section>`},
 setBizDate(v){bizDate=v||key;render()},
 bizSave(){const g=id=>Number($(id).value)||0,r={ads:g('b_ads'),ig:$('b_ig').checked};CH.forEach(c=>r[c]={o:g(`b_${c}_o`),s:g(`b_${c}_s`)});biz[bizDate]=r;save('dl_biz',biz);render()},
 fitnessView(){const l=[...wlog].sort((a,b)=>a.d.localeCompare(b.d)).slice(-30);let svg='';
  if(l.length>1){const ws=l.map(x=>x.w),mn=Math.min(...ws)-.5,mx=Math.max(...ws)+.5;svg=`<svg viewBox="0 0 300 80" style="width:100%;height:80px"><polyline points="${l.map((x,i)=>`${(i/(l.length-1)*280+10).toFixed(1)},${(70-(x.w-mn)/(mx-mn)*60).toFixed(1)}`).join(' ')}" fill="none" stroke="#7a5b3f" stroke-width="2"/></svg>`}
  const ch=l.length>1?l[l.length-1].w-l[0].w:0;
  return _fit()+`<section class="card" style="margin-top:14px"><div class="cardhead"><h3>Weight history</h3>${l.length>1?`<span class="pill">${ch>0?'+':''}${ch.toFixed(1)} kg</span>`:''}</div>${svg}<div class="addrow"><input id="wlogIn" type="number" step="0.1" min="1" placeholder="Today’s weight (kg)" onkeydown="if(event.key==='Enter')wlogAdd()"><button type="button" class="add" onclick="wlogAdd()">+</button></div>${[...l].reverse().slice(0,5).map(x=>`<div class="listitem"><span>${x.d}</span><span>${x.w} kg <button type="button" class="secondary row-action" onclick="wlogDel('${x.d}')">×</button></span></div>`).join('')||'<p class="sub">Log your weight to see the trend.</p>'}</section>`},
 wlogAdd(){const w=Number($('wlogIn').value);if(!(w>0))return;wlog=wlog.filter(x=>x.d!==key);wlog.push({d:key,w});save('dl_wlog',wlog);render()},
 wlogDel(d){wlog=wlog.filter(x=>x.d!==d);save('dl_wlog',wlog);render()}
});
const _ap2=window.applyPlannerData;window.applyPlannerData=d=>{_ap2(d);biz=load('dl_biz',{});wlog=load('dl_wlog',[])};

moneyMonth=key.slice(0,7);active=pageFromHash();nav();render();
})();

/* ===== Daylight AI upgrade: Jarvis-style assistant (HUD look, voice, hands-free, quick actions) ===== */
(()=>{
const $=id=>document.getElementById(id);
if(!$('dl-chat-panel')||typeof cloudClient==='undefined')return;
const box=$('dl-chat-messages'),orbs=()=>document.querySelectorAll('#dl-chat-launcher .dl-orb,.dl-chat-head .dl-orb');

/* 1. Use the upgraded backend (new tools, memory, correct local date) */
const FP=Object.getPrototypeOf(cloudClient.functions),inv=FP.invoke;
FP.invoke=function(name,opts){
 if(name!=='daylight-chat')return inv.call(this,name,opts);
 const tz=(Intl.DateTimeFormat().resolvedOptions().timeZone)||'Asia/Kolkata';
 return inv.call(this,'daylight-jarvis',{...opts,body:{...(opts&&opts.body),tz,today:typeof key!=='undefined'?key:undefined}});
};

/* 2. HUD look + chips */
const st=document.createElement('style');st.textContent=`
#dl-chat-panel{background:rgba(243,243,245,.84)!important;-webkit-backdrop-filter:blur(22px) saturate(1.1);backdrop-filter:blur(22px) saturate(1.1);border:1px solid rgba(255,255,255,.75)!important;color:#2a2c31!important;box-shadow:0 18px 60px rgba(40,42,50,.18)!important}
.dl-chat-head{border-color:rgba(60,62,70,.08)!important}
.dl-chat-head strong{font:500 18px Georgia,serif!important;color:#2a2c31}.dl-chat-head small{color:#7b7e86!important}
.dl-chat-minimize,.dl-chat-close,.dl-chat-full{color:#6b6e76!important}
.dl-chat-full{border:0;background:transparent;font-size:19px;padding:5px 8px;line-height:1;margin-left:auto}.dl-chat-full+.dl-chat-minimize{margin-left:0}
.dl-chat-messages{background:transparent!important}
.dl-chat-msg{background:rgba(255,255,255,.74)!important;color:#2a2c31;border:1px solid rgba(60,62,70,.07);animation:dlUp .3s ease both}
.dl-chat-msg.user{background:#34373d!important;border-color:#34373d;color:#f6f6f7}.dl-chat-msg.error{background:#fbeeee!important;border-color:#ebcaca}
.dl-chat-compose{background:rgba(255,255,255,.45)!important;border-color:rgba(60,62,70,.08)!important}
.dl-chat-compose textarea,#dl-chat-engine{background:rgba(255,255,255,.82)!important;color:#2a2c31!important;border-color:rgba(60,62,70,.12)!important}
.dl-chat-actions{flex-wrap:wrap}.dl-chat-actions button{background:rgba(255,255,255,.72)!important;color:#4a4d55!important;border-color:rgba(60,62,70,.12)!important}
.dl-chat-actions button.primary,.dl-chat-actions button.on{background:#34373d!important;color:#fff!important;border-color:#34373d!important}
.dl-chat-proposal{background:rgba(255,255,255,.85)!important;border-color:rgba(60,62,70,.14)!important;color:#2a2c31}.dl-chat-proposal strong+div{display:none}
.dl-chat-proposal button{background:#34373d!important;color:#fff!important;border-color:#34373d!important}.dl-chat-proposal button.cancel{background:transparent!important;color:#4a4d55!important;border-color:rgba(60,62,70,.2)!important}
.dl-chat-status{color:#7b7e86!important}.dl-chat-msg-tools button{color:#7b7e86!important}
.dl-orb{box-shadow:0 6px 18px rgba(40,42,50,.25),inset 0 1px 2px #ffffff18!important}.dl-state-listening .dl-orb-listener{border-color:rgba(255,255,255,.6)!important}
#dl-chips{display:flex;gap:6px;overflow-x:auto;padding:8px 12px 0;background:rgba(255,255,255,.45)}
#dl-chips button{flex:none;border:1px solid rgba(60,62,70,.12);background:rgba(255,255,255,.75);color:#4a4d55;border-radius:999px;padding:6px 11px;font-size:11px}
#dl-chat-panel.dl-full{inset:0!important;right:0!important;bottom:0!important;width:100vw!important;height:100dvh!important;max-width:none!important;border-radius:0!important;padding-top:env(safe-area-inset-top)}
.dl-full .dl-chat-head{padding:16px max(18px,calc((100% - 860px)/2))}
.dl-full .dl-chat-messages{padding:22px max(16px,calc((100% - 860px)/2));gap:14px}
.dl-full .dl-chat-msg{max-width:80%;font-size:15px;line-height:1.6;padding:12px 15px}
.dl-full #dl-chips{padding:10px max(16px,calc((100% - 860px)/2)) 0}
.dl-full .dl-chat-compose{padding:12px max(16px,calc((100% - 860px)/2)) calc(14px + env(safe-area-inset-bottom))}
.dl-full .dl-chat-compose textarea{font-size:15px;min-height:64px;max-height:200px}
.dl-full .dl-chat-proposal{max-width:80%}`;
document.head.appendChild(st);
document.querySelector('.dl-chat-head small').textContent='Online · at your service';
const chips=[['☀️ Briefing','Give me my daily briefing.'],['📋 Plan my day','Plan my day with time blocks based on my tasks and events.'],['⚠️ Overdue','What is overdue or at risk, and what should I do first?'],['📈 My numbers','How did my business numbers look this week? Give me one insight and one action.'],['💬 Just chat','I want to chat for a bit. Ask me about my day.']];
const row=document.createElement('div');row.id='dl-chips';
chips.forEach(([l,p])=>{const b=document.createElement('button');b.type='button';b.textContent=l;b.onclick=()=>{$('dl-chat-input').value=p;$('dl-chat-send').click()};row.appendChild(b)});
document.querySelector('.dl-chat-compose').before(row);

/* Full screen: only when you choose it; resets when the chat closes */
const panel=$('dl-chat-panel'),fb=document.createElement('button');
fb.type='button';fb.className='dl-chat-full';fb.textContent='⤢';fb.title='Full screen';fb.setAttribute('aria-label','Full screen');
document.querySelector('.dl-chat-minimize').before(fb);
const setFull=on=>{panel.classList.toggle('dl-full',on);fb.textContent=on?'⤡':'⤢';fb.title=on?'Exit full screen':'Full screen';box.scrollTop=box.scrollHeight};
fb.onclick=()=>setFull(!panel.classList.contains('dl-full'));
new MutationObserver(()=>{if(!panel.classList.contains('open'))setFull(false)}).observe(panel,{attributes:true,attributeFilter:['class']});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&panel.classList.contains('dl-full')&&(!$('dl-menu')||$('dl-menu').hidden)){e.stopPropagation();setFull(false)}},true);

/* 3. Default to cloud AI (the laptop agent is not always on) */
const eng=$('dl-chat-engine');eng.value=localStorage.getItem('dl_engine')||'cloud';eng.onchange=()=>localStorage.setItem('dl_engine',eng.value);

/* 4. Voice replies + hands-free conversation */
const synth=window.speechSynthesis,SR=window.SpeechRecognition||window.webkitSpeechRecognition;
let voiceOn=localStorage.getItem('dl_voice')==='1',hf=false,awaiting=false,rec=null,voiceErrors=0,listenTimer=null;
const status=t=>{$('dl-chat-status').textContent=t};
const mk=(label,fn)=>{const b=document.createElement('button');b.type='button';b.textContent=label;b.onclick=fn;$('dl-chat-send').before(b);return b};
const vb=mk('🔊 Voice',()=>{voiceOn=!voiceOn;localStorage.setItem('dl_voice',voiceOn?'1':'0');vb.classList.toggle('on',voiceOn);if(!voiceOn&&synth)synth.cancel()});
vb.classList.toggle('on',voiceOn);
const hb=mk('🎧 Hands-free',()=>{
 if(!SR){status('Voice input is not supported in this browser.');return}
 hf=!hf;hb.classList.toggle('on',hf);
 if(hf){voiceOn=true;vb.classList.add('on');localStorage.setItem('dl_voice','1');awaiting=false;voiceErrors=0;listen()}else{if(listenTimer)clearTimeout(listenTimer);if(rec)try{rec.stop()}catch(e){}if(synth)synth.cancel();status('Hands-free off')}
});
function listen(){
 if(!hf||awaiting||(synth&&synth.speaking))return;
 rec=new SR();rec.lang='en-IN';rec.interimResults=false;
 rec.onstart=()=>{status('🎧 Listening…');orbs().forEach(o=>o.classList.add('dl-state-listening'))};
 rec.onresult=e=>{voiceErrors=0;const t=e.results[0][0].transcript.trim();if(!t)return;
  const yes=/^(yes|yeah|confirm|do it|save it|go ahead|haan|ok save)\b/i.test(t),no=/^(no|cancel|never mind|leave it|nahi)\b/i.test(t);
  const c=document.querySelector('.dl-chat-proposal');
  if(c&&(yes||no)){const b=c.querySelector(yes?'button:not(.cancel)':'button.cancel');if(b){awaiting=true;b.click();return}}
  awaiting=true;$('dl-chat-input').value=t;$('dl-chat-send').click()};
 rec.onerror=e=>{
  if(e.error==='not-allowed'||e.error==='service-not-allowed'){hf=false;hb.classList.remove('on');status('Microphone is blocked in your browser settings.');return}
  if(e.error==='network'){voiceErrors++;if(voiceErrors>=3){hf=false;hb.classList.remove('on');status('Voice connection is unstable. Tap Hands-free to try again.');}}
 };
 rec.onend=()=>{orbs().forEach(o=>o.classList.remove('dl-state-listening'));if(hf&&!awaiting){if(listenTimer)clearTimeout(listenTimer);listenTimer=setTimeout(listen,700)}};
 try{rec.start()}catch(e){voiceErrors++;if(voiceErrors>=3){hf=false;hb.classList.remove('on');status('Could not start voice input. Tap Hands-free to try again.')}}
}
const after=()=>{awaiting=false;listen()};
function speak(text){
 if(!synth||!voiceOn)return false;
 const t=text.replace(/[*#_`>~]/g,'').replace(/\s+/g,' ').trim();if(!t)return false;
 synth.cancel();const u=new SpeechSynthesisUtterance(t.slice(0,900)),vs=synth.getVoices(),v=vs.find(x=>/en[-_]IN/i.test(x.lang))||vs.find(x=>/^en/i.test(x.lang));
 if(v){u.voice=v;u.lang=v.lang}else u.lang='en-IN';u.rate=1.03;
 u.onstart=()=>orbs().forEach(o=>o.classList.add('dl-state-speaking'));
 const done=()=>{orbs().forEach(o=>o.classList.remove('dl-state-speaking'));after()};u.onend=done;u.onerror=done;synth.speak(u);return true;
}

/* 5. Finish "thinking" bubbles (stops the stuck dots) and speak the reply */
new MutationObserver(()=>{box.querySelectorAll('.dl-chat-msg.dl-thinking,.dl-chat-msg.dl-confirm-result').forEach(b=>{
 const t=b.textContent.trim();if(!t||t==='Thinking'||t==='Saving your confirmed change…')return;
 if(b.classList.contains('dl-thinking'))b.classList.remove('dl-thinking');
 if(b.dataset.voiceHandled==='1')return;
 b.dataset.voiceHandled='1';
 if(b.classList.contains('error')){if(!speak(t))after();return}
 if(!speak(t))after();
})}).observe(box,{childList:true,subtree:true,characterData:true});
/* ===== Compact composer: [+] [message] [mic] [send]. Everything else lives in the + menu. ===== */
const cs=document.createElement('style');cs.textContent=`
.dl-chat-compose{position:relative}
.dl-bar{display:flex;align-items:flex-end;gap:6px}
.dl-bar textarea{flex:1;min-width:0;resize:none!important;min-height:42px!important;max-height:140px;margin:0;border-radius:21px!important;padding:11px 14px!important}
.dl-bar button{flex:none;width:42px;height:42px;border-radius:50%!important;padding:0!important;font-size:17px;line-height:1;border:1px solid rgba(60,62,70,.14);background:rgba(255,255,255,.82);color:#4a4d55}
#dl-plus{font-size:25px;transition:transform .2s ease}
.dl-bar #dl-chat-send{background:#34373d!important;color:#fff!important;border-color:#34373d!important;margin-left:0!important}
.dl-chat-status{margin-top:5px!important;min-height:12px}
#dl-menu{position:absolute;left:10px;right:10px;bottom:100%;margin-bottom:4px;background:rgba(250,250,251,.97);border:1px solid rgba(60,62,70,.12);border-radius:18px;padding:12px;box-shadow:0 12px 40px rgba(40,42,50,.2);max-height:60vh;overflow:auto;animation:dlPop .2s ease both;z-index:5}
#dl-menu[hidden]{display:none}
.dl-menu-label{font-size:10px;letter-spacing:.08em;text-transform:uppercase;color:#7b7e86;margin:2px 2px 8px}.dl-menu-label:not(:first-child){margin-top:14px}
#dl-menu #dl-chips{display:flex;flex-wrap:wrap;gap:6px;padding:0;background:transparent;overflow:visible}
.dl-menu-tools{display:flex;flex-wrap:wrap;gap:6px;margin-bottom:8px}
#dl-menu button{flex:none;border:1px solid rgba(60,62,70,.13);background:rgba(255,255,255,.92);color:#4a4d55;border-radius:999px;padding:8px 12px;font-size:12px}
#dl-menu button.on{background:#34373d;color:#fff;border-color:#34373d}
#dl-menu select{width:100%}
.dl-full #dl-menu{left:max(16px,calc((100% - 860px)/2));right:max(16px,calc((100% - 860px)/2))}`;
document.head.appendChild(cs);
const comp=document.querySelector('.dl-chat-compose'),inp=$('dl-chat-input'),sendB=$('dl-chat-send'),micB=$('dl-chat-mic'),clearB=$('dl-chat-clear');
const menu=document.createElement('div');menu.id='dl-menu';menu.hidden=true;
const lab=t=>{const d=document.createElement('div');d.className='dl-menu-label';d.textContent=t;return d};
const tools=document.createElement('div');tools.className='dl-menu-tools';tools.append(vb,hb,clearB);
menu.append(lab('Quick actions'),row,lab('Controls'),tools,eng);
const plus=document.createElement('button');plus.type='button';plus.id='dl-plus';plus.textContent='+';
plus.setAttribute('aria-label','Quick actions and controls');plus.setAttribute('aria-expanded','false');
micB.textContent='🎙';micB.title='Speak';sendB.textContent='↑';sendB.title='Send';sendB.setAttribute('aria-label','Send');
inp.rows=1;
const bar=document.createElement('div');bar.className='dl-bar';bar.append(plus,inp,micB,sendB);
comp.replaceChildren(menu,bar,$('dl-chat-status'));
const setMenu=on=>{menu.hidden=!on;plus.textContent=on?'×':'+';plus.setAttribute('aria-expanded',String(on))};
plus.onclick=()=>setMenu(menu.hidden);
menu.addEventListener('click',e=>{if(e.target.closest('button'))setTimeout(()=>setMenu(false),150)});
document.addEventListener('pointerdown',e=>{if(!menu.hidden&&!menu.contains(e.target)&&!plus.contains(e.target))setMenu(false)});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!menu.hidden){e.stopPropagation();setMenu(false)}},true);
new MutationObserver(()=>{if(!panel.classList.contains('open'))setMenu(false)}).observe(panel,{attributes:true,attributeFilter:['class']});
const fit=()=>{inp.style.height='auto';inp.style.height=Math.min(inp.scrollHeight,140)+'px'};
inp.addEventListener('input',fit);sendB.addEventListener('click',()=>setTimeout(fit,50));
setInterval(()=>{if(panel.classList.contains('open'))fit()},500);

/* ===== Jarvis memory manager: uses existing per-user RLS policies ===== */
const memoryButton=document.createElement('button');
memoryButton.type='button';memoryButton.textContent='🧠 Memories';memoryButton.title='Review and manage Jarvis memories';
tools.appendChild(memoryButton);
const memoryLayer=document.createElement('section');
memoryLayer.id='dl-memory-layer';
memoryLayer.setAttribute('role','dialog');memoryLayer.setAttribute('aria-modal','true');memoryLayer.setAttribute('aria-label','Jarvis memory manager');
memoryLayer.hidden=true;
memoryLayer.innerHTML='<div class="dl-memory-panel"><header class="dl-memory-head"><div><strong>Jarvis memories</strong><small>Things Jarvis has saved about you</small></div><button type="button" class="dl-memory-close" aria-label="Close">×</button></header><div class="dl-memory-tools"><input class="dl-memory-search" type="search" placeholder="Search memories…" aria-label="Search memories"><select class="dl-memory-filter" aria-label="Filter memories"><option value="all">All memories</option><option value="personal">Personal</option><option value="preferences">Preferences</option><option value="work">Work & projects</option><option value="other">Other</option></select></div><form class="dl-memory-add"><textarea maxlength="2000" rows="2" placeholder="Add something Jarvis should remember…" aria-label="New memory"></textarea><button type="submit">＋ Add memory</button></form><div class="dl-memory-count" aria-live="polite">Loading memories…</div><div class="dl-memory-list" aria-live="polite"></div><p class="dl-memory-foot">Memories are private to your signed-in account. Editing saves the new version before removing the old one.</p></div>';
document.body.appendChild(memoryLayer);
const memoryStyle=document.createElement('style');
memoryStyle.textContent='#dl-memory-layer{position:fixed;inset:0;z-index:10020;background:rgba(25,26,30,.48);display:flex;align-items:center;justify-content:center;padding:16px}#dl-memory-layer[hidden]{display:none}.dl-memory-panel{width:min(620px,100%);max-height:min(82dvh,760px);display:flex;flex-direction:column;background:#fffefa;color:#292923;border:1px solid #e9e5dc;border-radius:22px;box-shadow:0 22px 70px #16161635;overflow:hidden}.dl-memory-head{display:flex;align-items:center;justify-content:space-between;padding:18px 20px;border-bottom:1px solid #ece8df}.dl-memory-head strong{display:block;font-size:17px}.dl-memory-head small{display:block;color:#77756e;font-size:12px;margin-top:3px}.dl-memory-close{border:0;background:#f1eee7;border-radius:50%;width:36px;height:36px;font-size:24px;color:#45433d}.dl-memory-tools{display:flex;gap:8px;padding:12px 16px 0}.dl-memory-tools input,.dl-memory-tools select,.dl-memory-add textarea,.dl-memory-edit textarea{min-width:0;border:1px solid #e5e0d6;border-radius:11px;background:#fff;color:#292923;padding:10px;font:inherit;font-size:13px}.dl-memory-tools input{flex:1}.dl-memory-tools select{max-width:155px}.dl-memory-add{display:flex;gap:8px;padding:12px 16px;align-items:stretch;border-bottom:1px solid #ece8df}.dl-memory-add textarea{flex:1;resize:vertical;min-height:42px}.dl-memory-add button,.dl-memory-edit button{border:0;border-radius:11px;background:#34373d;color:white;padding:9px 12px;font-size:12px;font-weight:600}.dl-memory-count{padding:10px 18px 4px;color:#77756e;font-size:11px}.dl-memory-list{padding:6px 14px 14px;overflow:auto;overscroll-behavior:contain;min-height:90px}.dl-memory-item{border:1px solid #ece8df;border-radius:13px;padding:12px;margin:7px 2px;background:#fff}.dl-memory-meta{display:flex;justify-content:space-between;gap:8px;align-items:center;margin-bottom:7px;color:#89857c;font-size:10px}.dl-memory-tag{border-radius:99px;background:#f1eee7;padding:4px 8px;color:#5e5a51}.dl-memory-content{font-size:13px;line-height:1.5;white-space:pre-wrap;overflow-wrap:anywhere}.dl-memory-actions{display:flex;justify-content:flex-end;gap:7px;margin-top:10px}.dl-memory-actions button{border:1px solid #e6e1d8;background:#faf8f3;color:#4a4842;border-radius:9px;padding:6px 10px;font-size:11px}.dl-memory-actions button.danger{color:#a33b35}.dl-memory-edit{display:grid;gap:8px}.dl-memory-edit textarea{width:100%;min-height:82px;resize:vertical}.dl-memory-empty{padding:28px 12px;text-align:center;color:#858177;font-size:13px}.dl-memory-foot{padding:0 18px 14px;margin:0;color:#8b877e;font-size:10px;line-height:1.4}@media(max-width:520px){#dl-memory-layer{padding:8px;align-items:flex-end}.dl-memory-panel{width:100%;max-height:88dvh;border-radius:20px 20px 14px 14px}.dl-memory-tools{flex-wrap:wrap}.dl-memory-tools input{flex-basis:100%}.dl-memory-tools select{max-width:none;width:100%}.dl-memory-add{flex-direction:column}.dl-memory-add button{min-height:40px}}';
document.head.appendChild(memoryStyle);
const memorySearch=memoryLayer.querySelector('.dl-memory-search'),memoryFilter=memoryLayer.querySelector('.dl-memory-filter');
const memoryList=memoryLayer.querySelector('.dl-memory-list'),memoryCount=memoryLayer.querySelector('.dl-memory-count'),memoryAdd=memoryLayer.querySelector('.dl-memory-add');
let memoryRows=[],memoryBusy=false;
const memoryNode=(tag,cls,txt)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(txt!==undefined)n.textContent=txt;return n};
const memoryCategory=content=>{
 const s=String(content||'').toLowerCase();
 if(/\b(prefer|likes?|dislikes?|favorite|favourite|style|tone|format|color|colour|wants?|avoid)\b/.test(s))return 'preferences';
 if(/\b(business|project|repo|github|vercel|supabase|daylight|ons|marketplace|shopify|work|brand|client|workflow|coding|code)\b/.test(s))return 'work';
 if(/\b(name|birthday|born|family|relationship|health|weight|hair|skin|diet|fitness|home|location|city|personal)\b/.test(s))return 'personal';
 return 'other';
};
const memoryCategoryLabel=c=>({personal:'Personal',preferences:'Preferences',work:'Work & projects',other:'Other'})[c]||'Other';
const memoryDate=value=>{const d=new Date(value);return Number.isNaN(d.getTime())?'Saved date unavailable':d.toLocaleDateString(undefined,{day:'numeric',month:'short',year:'numeric'})};
async function memoryUser(){
 const {data,error}=await cloudClient.auth.getSession();if(error)throw error;
 if(!data?.session?.user?.id)throw new Error('Please sign in again to manage memories.');
 return data.session.user.id;
}
function renderMemories(){
 const q=memorySearch.value.trim().toLowerCase(),cat=memoryFilter.value;
 const rows=memoryRows.filter(m=>(cat==='all'||memoryCategory(m.content)===cat)&&(!q||m.content.toLowerCase().includes(q)));
 memoryCount.textContent=rows.length+' of '+memoryRows.length+' memories';memoryList.replaceChildren();
 if(!rows.length){memoryList.append(memoryNode('div','dl-memory-empty',memoryRows.length?'No memories match this search.':'No saved memories yet. Add one above or ask Jarvis to remember something.'));return}
 rows.forEach(m=>{
  const card=memoryNode('article','dl-memory-item'),meta=memoryNode('div','dl-memory-meta');
  meta.append(memoryNode('span','dl-memory-tag',memoryCategoryLabel(memoryCategory(m.content))),memoryNode('span','',memoryDate(m.created_at)));
  card.append(meta,memoryNode('div','dl-memory-content',m.content));
  const actions=memoryNode('div','dl-memory-actions'),edit=memoryNode('button','','Edit'),del=memoryNode('button','danger','Delete');
  edit.type=del.type='button';edit.addEventListener('click',()=>beginMemoryEdit(m,card));del.addEventListener('click',()=>deleteMemory(m));
  actions.append(edit,del);card.append(actions);memoryList.append(card);
 });
}
async function loadMemories(){
 memoryCount.textContent='Loading your memories…';memoryList.replaceChildren();
 try{const uid=await memoryUser();const {data,error}=await cloudClient.from('ai_memories').select('id,content,created_at').eq('user_id',uid).order('created_at',{ascending:false});if(error)throw error;memoryRows=Array.isArray(data)?data:[];renderMemories()}
 catch(e){memoryCount.textContent='Could not load memories';memoryList.append(memoryNode('div','dl-memory-empty',e.message||'Please try again.'))}
}
function openMemories(){setMenu(false);memoryLayer.hidden=false;document.body.style.overflow='hidden';loadMemories();memoryLayer.querySelector('.dl-memory-close').focus()}
function closeMemories(){memoryLayer.hidden=true;document.body.style.overflow='';memoryButton.focus()}
memoryButton.addEventListener('click',openMemories);
memoryLayer.querySelector('.dl-memory-close').addEventListener('click',closeMemories);
memoryLayer.addEventListener('click',e=>{if(e.target===memoryLayer)closeMemories()});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!memoryLayer.hidden){e.stopPropagation();closeMemories()}},true);
memorySearch.addEventListener('input',renderMemories);memoryFilter.addEventListener('change',renderMemories);
memoryAdd.addEventListener('submit',async e=>{
 e.preventDefault();if(memoryBusy)return;const field=memoryAdd.querySelector('textarea'),content=field.value.trim();if(!content)return;
 memoryBusy=true;const btn=memoryAdd.querySelector('button');btn.disabled=true;btn.textContent='Saving…';
 try{const uid=await memoryUser();const {data,error}=await cloudClient.from('ai_memories').insert({user_id:uid,content}).select('id,content,created_at').single();if(error)throw error;memoryRows.unshift(data);field.value='';renderMemories()}
 catch(err){memoryCount.textContent='Save failed: '+(err.message||'Please try again.')}
 finally{memoryBusy=false;btn.disabled=false;btn.textContent='＋ Add memory'}
});
function beginMemoryEdit(memory,card){
 const form=memoryNode('form','dl-memory-edit'),area=memoryNode('textarea');area.maxLength=2000;area.value=memory.content;area.setAttribute('aria-label','Edit memory');
 const actions=memoryNode('div','dl-memory-actions'),cancel=memoryNode('button','','Cancel'),save=memoryNode('button','','Save changes');cancel.type=save.type='button';
 cancel.addEventListener('click',renderMemories);
 save.addEventListener('click',async()=>{
  const revised=area.value.trim();if(!revised){area.focus();return}if(revised===memory.content){renderMemories();return}if(memoryBusy)return;
  memoryBusy=true;save.disabled=true;save.textContent='Saving…';
  try{
   const uid=await memoryUser();
   // Save the replacement first; never remove the original before this succeeds.
   const {data:newRow,error:insertError}=await cloudClient.from('ai_memories').insert({user_id:uid,content:revised}).select('id,content,created_at').single();
   if(insertError)throw insertError;
   const {data:deleted,error:deleteError}=await cloudClient.from('ai_memories').delete().eq('id',memory.id).eq('user_id',uid).select('id');
   if(deleteError||!deleted?.length){memoryRows.unshift(newRow);renderMemories();memoryCount.textContent='Updated copy saved, but the old copy could not be removed. Both copies are kept; retry deleting the older one.';return}
   memoryRows=memoryRows.filter(x=>x.id!==memory.id);memoryRows.unshift(newRow);renderMemories();
  }catch(err){memoryCount.textContent='Edit failed; your original memory was kept. '+(err.message||'Please try again.')}
  finally{memoryBusy=false}
 });
 actions.append(cancel,save);form.append(area,actions);card.replaceChildren(form);area.focus();
}
async function deleteMemory(memory){
 if(memoryBusy||!window.confirm('Delete this saved memory? This cannot be undone.'))return;memoryBusy=true;
 try{const uid=await memoryUser();const {data,error}=await cloudClient.from('ai_memories').delete().eq('id',memory.id).eq('user_id',uid).select('id');if(error)throw error;if(!data?.length)throw new Error('No row was deleted. Refresh and try again.');memoryRows=memoryRows.filter(x=>x.id!==memory.id);renderMemories()}
 catch(err){memoryCount.textContent='Delete failed: '+(err.message||'Please try again.')}
 finally{memoryBusy=false}
}

})();
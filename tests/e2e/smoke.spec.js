const {test,expect}=require('@playwright/test');

const SUPABASE_MOCK=[
"window.supabase={createClient:function(){",
" const session={user:{id:'qa-user',email:'qa@example.test'},access_token:'qa-token'};",
" return {",
"  auth:{getSession:async()=>({data:{session},error:null}),onAuthStateChange:()=>({data:{subscription:{unsubscribe(){}}}}),signOut:async()=>({error:null})},",
"  from:function(table){",
"   if(table==='daylight_ai_conversations'){window.__daylightConversations=window.__daylightConversations||[];let filters={},payload=null,deleting=false;const q={select(){return q},eq(k,v){filters[k]=v;return q},order(){return q},limit:async()=>({data:window.__daylightConversations.filter(x=>x.user_id===filters.user_id).sort((a,b)=>Date.parse(b.updated_at||b.created_at)-Date.parse(a.updated_at||a.created_at)),error:null}),insert(v){payload=v;return {select(){return {single:async()=>{const row={...payload,id:'qa-conv-'+(window.__daylightConversations.length+1),created_at:new Date().toISOString(),updated_at:payload.updated_at||new Date().toISOString()};window.__daylightConversations.push(row);return {data:row,error:null}}}}}},update(v){payload=v;return q},delete(){deleting=true;return q},maybeSingle:async()=>{const row=window.__daylightConversations.find(x=>x.id===filters.id&&x.user_id===filters.user_id);if(!row)return {data:null,error:null};Object.assign(row,payload);return {data:row,error:null}},then(resolve){const index=window.__daylightConversations.findIndex(x=>x.id===filters.id&&x.user_id===filters.user_id);const row=index>=0?window.__daylightConversations[index]:null;if(deleting&&index>=0)window.__daylightConversations.splice(index,1);else if(payload&&row)Object.assign(row,payload);return Promise.resolve({data:row,error:null}).then(resolve)}};return q}",
"   if(table==='planner_data'){let filters={},payload=null,mode='select';const q={select(){return q},eq(k,v){filters[k]=v;return q},maybeSingle:async()=>({data:window.__plannerRow||null,error:null}),update(v){payload=v;mode='update';return q},insert(v){payload=v;mode='insert';return q},then(resolve){let data=null,error=null;if(mode==='insert'){if(window.__plannerRow){error={message:'duplicate key value violates unique constraint'}}else{window.__plannerRow={...payload};data=[{updated_at:payload.updated_at}]}}else if(mode==='update'){if(window.__plannerRow&&window.__plannerRow.user_id===filters.user_id&&window.__plannerRow.updated_at===filters.updated_at){Object.assign(window.__plannerRow,payload);data=[{updated_at:payload.updated_at}]}}return Promise.resolve({data,error}).then(resolve)}};return q}",
"   return {select(){return this},eq(){return this},maybeSingle:async()=>({data:null,error:null}),upsert:async()=>({error:null}),insert(){return {select(){return {single:async()=>({data:{id:'qa-job'},error:null})}}}},single:async()=>({data:{status:'pending',response:null,error:null,updated_at:new Date().toISOString()},error:null})};",
"  },",
"  channel:()=>{const channel={handlers:[],on(event,filter,handler){this.handlers.push({event,filter,handler});window.__daylightRealtimeHandlers=this.handlers;return this},subscribe(){return this}};return channel},removeChannel:async()=>{},",
"  functions:{invoke:async(_name,args)=>{const body=args?.body||{};window.__daylightInvocations=window.__daylightInvocations||[];window.__daylightInvocations.push(body);if(body.confirmAction){const reply=body.confirmAction.type==='save_memory'?'Saved to Daylight memory.':body.confirmAction.type==='add_checklist_item'?'Added to your Checklist: '+body.confirmAction.item+'.':'Removed that saved memory from Daylight.';return {data:{reply,saved:true},error:null}}if(body.message?.toLowerCase().includes('checklist'))return {data:{reply:'Please review this Checklist change.',actionProposal:{type:'add_checklist_item',item:'Milk',label:'Add to Checklist'}},error:null};if(body.message?.toLowerCase().includes('remember'))return {data:{reply:'Please review this memory.',actionProposal:{type:'save_memory',content:'Prefers concise daily planning.',label:'Save this to Daylight memory'}},error:null};if(body.message?.toLowerCase().includes('forget'))return {data:{reply:'Please review this memory deletion.',actionProposal:{type:'forget_memory',memory_id:'123e4567-e89b-12d3-a456-426614174000',content:'Prefers concise daily planning.',label:'Forget this saved memory'}},error:null};if(body.message?.includes('QA_MARKDOWN_XSS'))return {data:{reply:'**Health:** text\\n\\n* item\\n\\n<img src=x onerror=alert(1)>'},error:null};return {data:{reply:'QA response'},error:null}}}",
" };",
"}};"
].join('\n');

const baseSeed={
 dl_tasks:[],dl_notes:'',dl_expenses:[],
 dl_habits:Array.from({length:5},(_,i)=>({id:'ritual_'+i,t:'Ritual '+(i+1),done:false})),
 dl_habit_history:{},dl_habit_day:'2026-12-15',dl_task_day:'2026-12-15',
 dl_completion_by_date:{'2026-12-15':{tasks:[],habits:[]}},
 dl_groceries:[],dl_events:[],dl_rules:[],dl_reflections:{},dl_weight:'79',
 dl_money_accounts:[{id:'cash',name:'Cash',kind:'Cash',opening:0},{id:'upi',name:'UPI',kind:'UPI',opening:0}],
 dl_money_categories:[{name:'Food',subs:['Groceries','Restaurants']},{name:'Transport',subs:['Petrol']}],
 dl_subscriptions:[],dl_idea_notes:[]
};

async function boot(page,seed=baseSeed){
 await page.route('**/@supabase/supabase-js@2*',route=>route.fulfill({status:200,contentType:'application/javascript',body:SUPABASE_MOCK}));
 await page.addInitScript(data=>{for(const [key,value] of Object.entries(data))localStorage.setItem(key,JSON.stringify(value));window.__plannerRow={user_id:'qa-user',data:JSON.parse(JSON.stringify(data)),updated_at:'2026-12-23T13:00:00.000Z'};},seed);
 const errors=[];
 page.on('console',msg=>{if(msg.type()==='error')errors.push(msg.text())});
 page.on('pageerror',error=>errors.push(error.message));
 await page.goto('/');
 await expect(page.locator('#appShell')).toBeVisible();
 await expect(page.locator('#nav')).toBeVisible();
 await expect.poll(()=>page.evaluate(()=>window.__daylightRealtimeHandlers?.length||0)).toBeGreaterThanOrEqual(2);
 return errors;
}

test('planner subscribes to realtime INSERT and UPDATE and applies clean remote snapshots',async({page})=>{
 const errors=await boot(page);
 const registered=await page.evaluate(()=>window.__daylightRealtimeHandlers?.map(x=>x.filter?.event)||[]);
 expect(registered).toContain('INSERT');
 expect(registered).toContain('UPDATE');
 await page.evaluate(()=>{
  const baseline=currentPlannerData();
  window.__plannerRow.data=baseline;
  lastCloudJson=JSON.stringify(baseline);
  const handler=window.__daylightRealtimeHandlers.find(x=>x.filter?.event==='INSERT').handler;
  handler({new:{data:{...baseline,dl_tasks:[{t:'Remote task',cat:'Personal',done:false}]}}});
 });
 await expect.poll(()=>page.evaluate(()=>JSON.parse(localStorage.getItem('dl_tasks')||'[]').map(({t,cat,done})=>({t,cat,done})))).toEqual([{t:'Remote task',cat:'Personal',done:false}]);
 expect(errors).toEqual([]);
});

test('planner realtime UPDATE applies a clean remote snapshot',async({page})=>{
 const errors=await boot(page);
 await page.evaluate(()=>{
  const baseline=currentPlannerData();
  window.__plannerRow.data=baseline;
  lastCloudJson=JSON.stringify(baseline);
  const handler=window.__daylightRealtimeHandlers.find(x=>x.filter?.event==='UPDATE').handler;
  const remote={...baseline,dl_tasks:[{t:'Remote update',cat:'Business',done:false}]};
  handler({new:{data:remote,updated_at:'2026-12-23T15:00:00.000Z'}});
 });
 await expect.poll(()=>page.evaluate(()=>JSON.parse(localStorage.getItem('dl_tasks')||'[]').map(({t,cat,done})=>({t,cat,done})))).toEqual([{t:'Remote update',cat:'Business',done:false}]);
 expect(errors).toEqual([]);
});

test('planner realtime updates preserve dirty local data',async({page})=>{
 await boot(page);
 await page.evaluate(()=>{
  tasks=[{t:'Local unsaved task',cat:'Personal',done:false}];
  window.save('dl_tasks',tasks);
  const handler=window.__daylightRealtimeHandlers.find(x=>x.filter?.event==='UPDATE').handler;
  handler({new:{data:{...currentPlannerData(),dl_tasks:[{t:'Remote stale task',cat:'Personal',done:false}]}}});
 });
 await expect.poll(()=>page.evaluate(()=>JSON.parse(localStorage.getItem('dl_tasks')||'[]'))).toEqual([{t:'Local unsaved task',cat:'Personal',done:false}]);
});

test('planner compare-and-swap preserves local edits when another device saves first',async({page})=>{
 await boot(page);
 await page.evaluate(()=>{
  tasks=[{t:'My local edit',cat:'Personal',done:false}];
  window.save('dl_tasks',tasks);
  window.__plannerRow.data={...currentPlannerData(),dl_tasks:[{t:'Other device edit',cat:'Work',done:false}]};
  window.__plannerRow.updated_at='2026-12-23T14:00:00.000Z';
  const handler=window.__daylightRealtimeHandlers.find(x=>x.filter?.event==='UPDATE').handler;
  handler({new:window.__plannerRow});
 });
 await expect.poll(()=>page.evaluate(()=>JSON.parse(localStorage.getItem('dl_tasks')||'[]'))).toEqual([{t:'My local edit',cat:'Personal',done:false}]);
 await expect(page.locator('#cloudStatus')).toContainText('Sync conflict');
});

test('cloud conflict recovery can restore the latest cloud version',async({page})=>{
 await boot(page);
 await page.evaluate(()=>{
  tasks=[{t:'Local copy',cat:'Personal',done:false}];
  window.save('dl_tasks',tasks);
  window.__plannerRow.data={...currentPlannerData(),dl_tasks:[{t:'Cloud copy',cat:'Business',done:false}]};
  window.__plannerRow.updated_at='2026-12-23T15:00:00.000Z';
  window.__daylightRealtimeHandlers.find(x=>x.filter?.event==='UPDATE').handler({new:window.__plannerRow});
 });
 await expect(page.locator('#cloudStatus')).toContainText('Sync conflict');
 await page.getByRole('button',{name:'Use cloud version'}).click();
 await expect.poll(()=>page.evaluate(()=>JSON.parse(localStorage.getItem('dl_tasks')||'[]').map(({t,cat,done})=>({t,cat,done})))).toEqual([{t:'Cloud copy',cat:'Business',done:false}]);
 await expect(page.locator('#cloudStatus')).toContainText('Using the cloud version');
});

test('cloud conflict recovery can keep this device and retry the save',async({page})=>{
 await boot(page);
 await page.evaluate(()=>{
  tasks=[{t:'Local copy',cat:'Personal',done:false}];
  window.save('dl_tasks',tasks);
  window.__plannerRow.data={...currentPlannerData(),dl_tasks:[{t:'Cloud copy',cat:'Business',done:false}]};
  window.__plannerRow.updated_at='2026-12-23T15:01:00.000Z';
  window.__daylightRealtimeHandlers.find(x=>x.filter?.event==='UPDATE').handler({new:window.__plannerRow});
 });
 await expect(page.locator('#cloudStatus')).toContainText('Sync conflict');
 await page.evaluate(()=>{tasks=[{t:'Latest local edit',cat:'Personal',done:false}];window.save('dl_tasks',tasks)});
 await page.getByRole('button',{name:'Keep this device'}).click();
 await expect.poll(()=>page.evaluate(()=>window.__plannerRow.data.dl_tasks.map(({t,cat,done})=>({t,cat,done})))).toEqual([{t:'Latest local edit',cat:'Personal',done:false}]);
 await expect(page.locator('#cloudStatus')).toContainText('All changes synced');
});

test('Daylight AI edge function rejects oversized bodies and uses real India calendar dates',async()=>{
 const fs=require('fs');
 const path=require('path');
 const source=fs.readFileSync(path.join(process.cwd(),'supabase/functions/daylight-chat/index.ts'),'utf8');
 expect(source).toContain('new TextEncoder().encode(rawBody).byteLength > 128 * 1024');
 expect(source).toContain('function indiaDateKey(instant = new Date())');
 expect(source).toContain('timeZone: "Asia/Kolkata"');
 expect(source).toContain('d.toISOString().slice(0, 10) !== value');
 expect(source).toContain('const today = indiaDateKey()');
});

test('Daylight AI hides internal thought parts and always clears its thinking indicator',async()=>{
 const fs=require('fs');
 const path=require('path');
 const edge=fs.readFileSync(path.join(process.cwd(),'supabase/functions/daylight-chat/index.ts'),'utf8');
 const chat=fs.readFileSync(path.join(process.cwd(),'daylight-ai.js'),'utf8');
 expect(edge).toContain('parts.filter((part: any) => part.thought !== true)');
 expect(chat).toContain("setStatus('Daylight is thinking…')");
 expect(chat).toContain('typingRow?.remove();typingRow=null;');
 expect(chat).toContain('if(timeoutId)clearTimeout(timeoutId);');
});

test('Daylight AI exposes Gemini and local Ollama provider modes with account persistence',async({page})=>{
 const errors=await boot(page);
 await expect(page.locator('#dl-chat-launcher')).toBeVisible();
 await page.locator('#dl-chat-launcher').click();
 const provider=page.locator('#dl-ai-provider');
 await expect(provider).toBeVisible();
 await expect(provider.locator('option')).toHaveCount(2);
 await expect(provider.locator('option').nth(0)).toHaveText('Gemini Cloud');
 await expect(provider.locator('option').nth(1)).toHaveText('Local Ollama · read-only');
 await provider.selectOption('local');
 await expect(page.locator('#dl-chat-status')).toContainText('read-only');
 await expect.poll(()=>page.evaluate(()=>localStorage.getItem('dl_ai_provider_qa-user'))).toBe('local');
 await provider.selectOption('gemini');
 await expect(page.locator('#dl-chat-status')).toContainText('Gemini Cloud is ready');
 const voice=page.locator('#dl-chat-voice');
 await expect(voice).toBeVisible();
 await expect(voice).toHaveText('🔈 Voice off');
 const voiceSupported=await page.evaluate(()=>!!(window.speechSynthesis&&window.SpeechSynthesisUtterance));
 if(voiceSupported){
  await voice.click();
  await expect(voice).toHaveText('🔊 Voice on');
  await expect.poll(()=>page.evaluate(()=>localStorage.getItem('dl_ai_voice_qa-user'))).toBe('1');
  await voice.click();
  await expect(voice).toHaveText('🔈 Voice off');
 }
 expect(errors).toEqual([]);
});

test('Daylight AI supports daily overview and confirmed checklist actions',async()=>{
 const fs=require('fs');
 const path=require('path');
 const source=fs.readFileSync(path.join(process.cwd(),'supabase/functions/daylight-chat/index.ts'),'utf8');
 expect(source).toContain('name: "get_day_overview"');
 expect(source).toContain('name: "get_checklist"');
 expect(source).toContain('name: "propose_add_checklist_item"');
 expect(source).toContain('name: "propose_complete_checklist_item"');
 expect(source).toContain('name: "propose_remove_checklist_item"');
 expect(source).toContain('action.type === "add_checklist_item"');
 expect(source).toContain('action.type === "complete_checklist_item" || action.type === "remove_checklist_item"');
 expect(source).toContain('That checklist item already exists. No changes were made.');
 expect(source).toContain("I couldn't find exactly one matching checklist item. No changes were made.");
 expect(source).toContain('data.dl_groceries.push({ t: item, done: false })');
});

test('Today dashboard shows daily command centre and responsive summary',async({page})=>{
 await boot(page);
 await expect(page.locator('.today-hero')).toBeVisible();
 await expect(page.locator('.today-hero h1')).toBeVisible();
 await expect(page.locator('.today-hero-stats')).toBeVisible();
 await expect(page.getByRole('button',{name:/Quick capture/})).toBeVisible();
 await page.setViewportSize({width:390,height:844});
 await expect(page.locator('.today-hero-stats')).toBeVisible();
 const overflow=await page.evaluate(()=>document.documentElement.scrollWidth>window.innerWidth);
 expect(overflow).toBeFalsy();
});

test('planner backup export produces a readable JSON snapshot',async({page})=>{
 await boot(page);
 const downloadPromise=page.waitForEvent('download');
 await page.evaluate(()=>exportData());
 const download=await downloadPromise;
 expect(download.suggestedFilename()).toMatch(/^daylight-backup-\d{4}-\d{2}-\d{2}\.json$/);
 const filePath=await download.path();
 const fs=require('fs');
 const backup=JSON.parse(fs.readFileSync(filePath,'utf8'));
 expect(backup).toHaveProperty('dl_tasks');
 expect(backup).toHaveProperty('dl_habits');
 expect(Array.isArray(backup.dl_tasks)).toBeTruthy();
});

test('planner backup import restores a valid JSON snapshot',async({page})=>{
 await boot(page);
 const backup={dl_tasks:[{t:'Restored QA task',cat:'Personal',done:false}],dl_habits:[],dl_groceries:[]};
 page.once('dialog',dialog=>dialog.accept());
 const chooserPromise=page.waitForEvent('filechooser');
 await page.evaluate(()=>importData());
 const chooser=await chooserPromise;
 await chooser.setFiles({name:'daylight-backup.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(backup))});
 await expect.poll(()=>page.evaluate(()=>JSON.parse(localStorage.getItem('dl_tasks')||'[]')[0]?.t)).toBe('Restored QA task');
});

test('rejected cloud sync requests keep local data and show a recoverable status',async({page})=>{
 await boot(page);
 await page.evaluate(async()=>{
  tasks.push({t:'Offline-safe local task',cat:'Personal',done:false});
  cloudClient.from=()=>({update(){return {eq(){return {eq(){return {select(){return Promise.reject(new Error('network unavailable'))}}}}}}}});
  await pushCloudData();
 });
 await expect(page.locator('#cloudStatus')).toContainText('Sync paused');
 await expect(page.locator('#cloudStatus')).toContainText('saved on this device');
 await expect.poll(()=>page.evaluate(()=>tasks.some(x=>x.t==='Offline-safe local task'))).toBeTruthy();
});

test('offline and reconnect events provide clear cloud sync feedback',async({page})=>{
 await boot(page);
 await page.evaluate(()=>window.dispatchEvent(new Event('offline')));
 await expect(page.locator('#cloudStatus')).toContainText('Offline');
 await expect(page.locator('#cloudStatus')).toContainText('this device');
 await page.evaluate(()=>window.dispatchEvent(new Event('online')));
 await expect(page.locator('#cloudStatus')).toContainText(/Connection restored|Syncing|All changes synced/);
});

test('sign-out cleanup removes only planner data from the local browser cache',async({page})=>{
 await boot(page);
 await page.evaluate(()=>clearLocalPlannerData());
 const result=await page.evaluate(()=>({
  tasks:localStorage.getItem('dl_tasks'),
  notes:localStorage.getItem('dl_notes'),
  money:localStorage.getItem('dl_expenses'),
  conflict:localStorage.getItem('dl_cloud_conflict_backup'),
  auth:Object.keys(localStorage).filter(k=>k.includes('auth-token')).length
 }));
 expect(result.tasks).toBeNull();
 expect(result.notes).toBeNull();
 expect(result.money).toBeNull();
 expect(result.conflict).toBeNull();
});

test('mobile sign-in panel fits viewport without horizontal clipping',async({page})=>{
 await boot(page);
 await page.setViewportSize({width:390,height:844});
 await page.evaluate(()=>{
  document.getElementById('appShell').style.display='none';
  document.getElementById('authPanel').style.display='grid';
 });
 const panel=page.locator('#authPanel'),card=page.locator('#authPanel .auth-card');
 await expect(panel).toBeVisible();
 await expect(card).toBeVisible();
 const metrics=await page.evaluate(()=>{
  const panel=document.getElementById('authPanel'),card=panel.querySelector('.auth-card');
  return {viewport:innerWidth,document:document.documentElement.scrollWidth,panel:panel.getBoundingClientRect().width,cardRight:card.getBoundingClientRect().right,columns:getComputedStyle(panel).gridTemplateColumns};
 });
 expect(metrics.document).toBeLessThanOrEqual(metrics.viewport);
 expect(metrics.cardRight).toBeLessThanOrEqual(metrics.viewport+1);
 expect(metrics.columns.split(' ').length).toBe(1);
});

test('switching planner tabs restores the lightweight entrance animation',async({page})=>{
 await boot(page);
 await page.getByRole('button',{name:'Work',exact:true}).click();
 await expect(page.locator('#view')).toContainText(/work/i);
 await expect(page.locator('#view')).toHaveClass(/motion-enter/);
 await expect(page.locator('#view')).toHaveCSS('animation-name','daylightViewEnter');
 await page.getByRole('button',{name:'Checklist',exact:true}).click();
 await expect(page.locator('#view')).toContainText(/checklist/i);
 await expect(page.locator('#view')).toHaveCSS('animation-name','daylightViewEnter');
});

test('tab transitions work with browser back and forward navigation',async({page})=>{
 await boot(page);
 await page.getByRole('button',{name:'Work',exact:true}).click();
 await page.getByRole('button',{name:'Checklist',exact:true}).click();
 await page.goBack();
 await expect(page.locator('#view')).toHaveCSS('animation-name','daylightViewEnter');
 await expect(page.getByRole('button',{name:'Work',exact:true})).toHaveClass(/active/);
 await page.goForward();
 await expect(page.locator('#view')).toHaveCSS('animation-name','daylightViewEnter');
 await expect(page.getByRole('button',{name:'Checklist',exact:true})).toHaveClass(/active/);
});

test('reduced-motion preference disables tab and page entrance animations',async({page})=>{
 await boot(page);
 await page.emulateMedia({reducedMotion:'reduce'});
 await page.getByRole('button',{name:'Work',exact:true}).click();
 await expect(page.locator('#view')).not.toHaveClass(/motion-enter/);
 await expect(page.getByRole('button',{name:'Work',exact:true})).toHaveCSS('animation-name','none');
});

test('cloud planner cache is isolated when the authenticated account changes',async()=>{
 const fs=require('fs');
 const path=require('path');
 const source=fs.readFileSync(path.join(process.cwd(),'index.html'),'utf8');
 const sessionStart=source.indexOf('async function startCloudSession(user){');
 const sessionBody=source.slice(sessionStart,source.indexOf('async function signInOrCreate',sessionStart));
 expect(sessionBody).toContain("localStorage.getItem('dl_active_account_id')");
 expect(sessionBody).toContain('previousAccountId!==user.id)clearLocalPlannerData()');
 expect(sessionBody).toContain("localStorage.setItem('dl_active_account_id',user.id)");
 expect(sessionBody.indexOf('previousAccountId!==user.id')).toBeLessThan(sessionBody.indexOf('const generation=++cloudSessionGeneration'));
 const authStart=source.indexOf('cloudClient.auth.onAuthStateChange((event,session)=>{');
 const authBody=source.slice(authStart,source.indexOf('});',authStart)+3);
 expect(authBody).toContain("if(event==='SIGNED_OUT')");
 expect(authBody).toContain('cloudSessionGeneration++');
 expect(authBody).toContain('location.reload()');
 expect(authBody).toContain('cloudUser.id!==session.user.id');
 expect(source).toContain('let authRequestPending=false,plannerSignOutInProgress=false;');
 expect(authBody).toContain('if(!plannerSignOutInProgress)location.reload()');
 expect(source).toContain('plannerSignOutInProgress=true;');
 expect(authBody).toContain('if(!cloudUser)void startCloudSession(session.user)');
});

test('Daylight AI confirmed writes remain scoped to the signed-in user and reject stale planner versions',async()=>{
 const fs=require('fs');
 const path=require('path');
 const source=fs.readFileSync(path.join(process.cwd(),'supabase/functions/daylight-chat/index.ts'),'utf8');
 expect(source).toContain('"&user_id=eq." + encodeURIComponent(user.id)');
 expect(source).toContain('"&updated_at=eq." + encodeURIComponent(current.updated_at)');
 expect(source).toContain('Prefer: "return=representation"');
 expect(source).toContain('if (!Array.isArray(savedRows) || !savedRows.length) return respond(409');
 expect(source).toContain('"&user_id=eq." + encodeURIComponent(user.id)');
 expect(source).toContain('method: "DELETE"');
 expect(source).toContain('if (!Array.isArray(deleted) || !deleted.length) return respond(409');
});

test('confirmed Daylight AI notebook writes append real line breaks',async()=>{
 const fs=require('fs');
 const path=require('path');
 const source=fs.readFileSync(path.join(process.cwd(),'supabase/functions/daylight-chat/index.ts'),'utf8');
 expect(source).toContain('old + "\\n\\n" + note');
 expect(source).not.toContain('old + "\\\\n\\\\n" + note');
});

test('Daylight AI CORS only reflects trusted Daylight Vercel origins',async()=>{
 const fs=require('fs');
 const path=require('path');
 const source=fs.readFileSync(path.join(process.cwd(),'supabase/functions/daylight-chat/index.ts'),'utf8');
 expect(source).not.toContain('"Access-Control-Allow-Origin": "*"');
 expect(source).toContain('function isAllowedOrigin(origin: string): boolean');
 expect(source).toContain('allowedExactOrigins.has(origin)');
 for(const productionOrigin of ['https://daylight-life-os-aswin.vercel.app','https://daylight-life-os-gules.vercel.app','https://daylight-life-os-git-main-personal-5748.vercel.app']) expect(source).toContain(productionOrigin);
 expect(source).toContain('daylight-life-[a-z0-9]+-personal-5748');
 expect(source).toContain('daylight-life-os-git-[a-z0-9-]+-personal-5748');
 const trustedPreview = /^https:\/\/daylight-life-os-git-[a-z0-9-]+-personal-5748\.vercel\.app$/;
 expect(trustedPreview.test('https://daylight-life-os-git-fix-daylight-reliabil-ef851c-personal-5748.vercel.app')).toBeTruthy();
 expect(trustedPreview.test('https://untrusted.example.com')).toBeFalsy();
 expect(source).toContain('if (origin && !isAllowedOrigin(origin))');
 expect(source).toContain('Access-Control-Allow-Origin": origin');
});

test('local AI worker prompt is appended after prior conversation turns',async()=>{
 const fs=require('fs');
 const path=require('path');
 const script=fs.readFileSync(path.join(process.cwd(),'daylight-local-agent.ps1'),'utf8');
 expect(script).toContain('$Messages += @{role="user";content=[string]$Job.prompt}');
 expect(script).toContain('if ([string]::IsNullOrWhiteSpace([string]$RefreshToken))');
 expect(script).toContain('Daylight session refresh failed');
 expect(script).toContain('$ClaimedAt = (Get-Date).ToUniversalTime().ToString("o")');
 expect(script).toContain('&status=eq.processing&updated_at=eq.$([Uri]::EscapeDataString($ClaimedAt))');
 expect(script).toContain('Recovered after the local agent stopped before completing this job.');
});

test('all planner tabs render and their primary buttons respond without browser errors',async({page})=>{
 const errors=await boot(page);
 const tabs=['Today','Week','Work','Calendar','Checklist','Self-care','Fitness','Notebook','Notes','Money','Rules'];
 for(const name of tabs){
  await page.getByRole('button',{name,exact:true}).first().click();
  await expect(page.locator('#view')).toBeVisible();
  if(name==='Money'){
   for(const subtab of ['Overview','Daily','Insights','Calendar','Accounts','Subscriptions']){
    await page.locator('.money-tabs').getByRole('button',{name:subtab,exact:true}).click();
    await expect(page.locator('#view')).toBeVisible();
    if(subtab==='Overview'){
     await expect(page.locator('.money-overview-hero')).toBeVisible();
     await expect(page.locator('.money-quick-actions button')).toHaveCount(3);
     await expect(page.locator('.money-mini-accounts')).toContainText('Cash');
     await expect(page.locator('.money-mini-accounts')).toContainText('UPI');
    }
    if(subtab==='Insights'){
     await expect(page.locator('.money-insights')).toBeVisible();
     await expect(page.locator('.money-trend-chart')).toBeVisible();
    }
    if(subtab==='Calendar'){
     const maroon=await page.locator('.money-cal-day:not(.today) b').first().evaluate(el=>getComputedStyle(el).color);
     const todayNumber=page.locator('.money-cal-day.today b');
     expect(maroon).toBe('rgb(107, 45, 45)');
     await expect(todayNumber).toHaveCount(1);
     expect(await todayNumber.evaluate(el=>getComputedStyle(el).color)).not.toBe(maroon);
    }
    if(subtab==='Accounts'){
     await expect(page.locator('#view')).toContainText('Cash');
     await expect(page.locator('#view')).toContainText('UPI');
    }
   }
  }
  const primary=page.locator('#view button:visible').first();
  if(await primary.count())await primary.click();
  const modalCancel=page.locator('.dlm #m_x');if(await modalCancel.count())await modalCancel.click();
  const sheetClose=page.locator('.money-sheet-head button');if(await sheetClose.count())await sheetClose.click();
  await page.keyboard.press('Escape');
 }
 expect(errors).toEqual([]);
});

test('Notes can be created, edited, pinned, unpinned and deleted',async({page})=>{
 const errors=await boot(page);
 await page.getByRole('button',{name:'Notes',exact:true}).click();
 await page.getByRole('button',{name:/New idea/}).click();
 await page.locator('#ideaTitle').fill('QA note');
 await page.locator('#ideaContent').fill('First draft');
 await page.getByRole('button',{name:'Pin note'}).click();
 await expect(page.getByRole('button',{name:'Unpin note'})).toBeVisible();
 await page.getByRole('button',{name:'← All notes'}).click();
 await expect(page.getByText(/Pinned/)).toBeVisible();
 await page.locator('[data-note-action="open"]').click();
 await page.locator('#ideaContent').fill('Edited note content');
 await expect(page.locator('#ideaSaveStatus')).toContainText('Saved just now');
 await page.getByRole('button',{name:'Unpin note'}).click();
 await expect(page.getByRole('button',{name:'Pin note'})).toBeVisible();
 page.once('dialog',dialog=>dialog.accept());
 await page.getByRole('button',{name:'Delete note'}).click();
 await expect(page.getByText('Your ideas start here.')).toBeVisible();
 expect(errors).toEqual([]);
});

test('Money keypad entry, income-only categories, category management and 390px layout',async({page})=>{
 const errors=await boot(page);
 await page.getByRole('button',{name:'Money',exact:true}).click();
 await expect(page.locator('.money-overview')).toBeVisible();
 await page.locator('.money-quick-actions button').nth(0).click();
 await expect(page.locator('.money-sheet')).toBeVisible();
 await page.locator('.money-sheet-head button').click();
 await page.locator('.money-fab').click();
 await page.locator('.money-sheet').getByRole('button',{name:'Manage categories'}).click();
 await expect(page.locator('.money-manage')).toBeVisible();
 await page.getByRole('button',{name:'Back to Money'}).click();
 await page.locator('.money-fab').click();
 const keypad=page.locator('.money-keypad');
 await expect(keypad).toBeVisible();
 expect(await keypad.evaluate(el=>getComputedStyle(el).touchAction)).toBe('manipulation');
 expect(await keypad.locator('button').first().evaluate(el=>getComputedStyle(el).touchAction)).toBe('manipulation');
 expect(await keypad.evaluate(el=>getComputedStyle(el).userSelect)).toBe('none');
 await page.getByRole('button',{name:'1',exact:true}).tap();
 await page.getByRole('button',{name:'0',exact:true}).tap();
 await page.getByRole('button',{name:'0',exact:true}).tap();
 await expect(page.locator('.money-amount-display strong')).toHaveText('100');
 expect(await page.evaluate(()=>window.visualViewport?window.visualViewport.scale:1)).toBe(1);
 await page.getByRole('button',{name:/Food/}).click();
 await page.getByRole('button',{name:'Save',exact:true}).click();
 await expect(page.locator('#view')).toContainText('₹100');
 await page.getByRole('button',{name:'Manage categories'}).click();
 page.once('dialog',dialog=>dialog.accept(''));
 await page.locator('.money-manage-category').filter({hasText:'Food'}).locator('.money-manage-category-head').getByRole('button',{name:'Delete',exact:true}).click();
 await page.getByRole('button',{name:'Back to Money'}).click();
 await expect(page.locator('#view')).toContainText('Uncategorised');
 await expect(page.locator('#view')).toContainText('₹100');

 await page.locator('.money-fab').click();
 await page.getByRole('button',{name:'Income',exact:true}).click();
 await expect(page.getByRole('button',{name:/Salary/})).toBeVisible();
 await expect(page.locator('.money-category-grid').getByRole('button',{name:/Food/})).toHaveCount(0);
 await page.getByRole('button',{name:'5',exact:true}).tap();
 await page.getByRole('button',{name:/Salary/}).click();
 await page.locator('.money-sheet').evaluate(el=>{el.scrollTop=el.scrollHeight});
 await page.getByRole('button',{name:'Save',exact:true}).click();

 await page.locator('.money-tabs').getByRole('button',{name:'Daily',exact:true}).click();
 await page.locator('.money-tools select').nth(0).selectOption('Income');
 const incomeOptions=await page.locator('.money-tools select').nth(1).locator('option').allTextContents();
 expect(incomeOptions).toContain('Salary');expect(incomeOptions).not.toContain('Food');
 await page.locator('.money-fab').click();
 await page.getByRole('button',{name:'Transfer',exact:true}).click();
 await expect(page.locator('.money-category-grid')).toHaveCount(0);
 await expect(page.locator('.money-subcategories')).toHaveCount(0);
 await page.locator('.money-sheet-head button').click();

 await page.getByRole('button',{name:'Insights',exact:true}).click();
 await page.getByRole('button',{name:'Income',exact:true}).click();
 await expect(page.locator('.money-insights')).toContainText('Salary');
 await expect(page.locator('.money-insights')).not.toContainText('Food');

 await page.getByRole('button',{name:'Manage categories'}).click();
 await page.locator('#moneyNewCategoryName').fill('QA temporary');
 await page.getByRole('button',{name:'Add',exact:true}).click();
 const category=page.locator('.money-manage-category').filter({hasText:'QA temporary'});
 await expect(category).toBeVisible();
 page.once('dialog',dialog=>dialog.accept('QA renamed'));
 await category.getByRole('button',{name:'Rename',exact:true}).click();
 const renamed=page.locator('.money-manage-category').filter({hasText:'QA renamed'});
 await expect(renamed).toBeVisible();
 await renamed.evaluate(el=>el.scrollIntoView({block:'center',inline:'nearest',behavior:'instant'}));
 page.once('dialog',dialog=>dialog.accept('QA subcategory'));
 await renamed.getByRole('button',{name:/Add subcategory/}).click();
 const sub=renamed.locator('.money-manage-sub').filter({hasText:'QA subcategory'});
 await expect(sub).toBeVisible();
 page.once('dialog',dialog=>dialog.accept('QA subcategory renamed'));
 await sub.getByRole('button',{name:'Rename',exact:true}).click();
 const renamedSub=renamed.locator('.money-manage-sub').filter({hasText:'QA subcategory renamed'});
 await expect(renamedSub).toBeVisible();
 await renamedSub.evaluate(el=>el.scrollIntoView({block:'center',inline:'nearest'}));
 await renamedSub.getByRole('button',{name:'Delete',exact:true}).click();
 await expect(renamed.locator('.money-manage-sub').filter({hasText:'QA subcategory renamed'})).toHaveCount(0);
 await renamed.getByRole('button',{name:'Delete',exact:true}).click();
 await expect(page.locator('.money-manage-category').filter({hasText:'QA renamed'})).toHaveCount(0);

 await page.getByRole('button',{name:'Back to Money'}).click();
 await page.locator('.money-fab').click();
 const fontSizes=await page.locator('#view input, #view textarea').evaluateAll(els=>els.map(el=>Number.parseFloat(getComputedStyle(el).fontSize)));
 expect(fontSizes.every(size=>size>=16)).toBe(true);
 await page.locator('.money-sheet-head button').click();
 const fab=await page.locator('.money-fab').boundingBox();
 const chat=await page.locator('#dl-chat-launcher').boundingBox();
 expect(fab).not.toBeNull();expect(chat).not.toBeNull();
 expect(fab.x).toBeGreaterThanOrEqual(0);
 expect(fab.x+fab.width).toBeLessThan(chat.x);
 expect(await page.evaluate(({x,y})=>document.elementFromPoint(x,y)?.closest('.money-fab')!==null,{x:fab.x+fab.width/2,y:fab.y+fab.height/2})).toBe(true);
 expect(await page.evaluate(()=>window.visualViewport?window.visualViewport.scale:1)).toBe(1);
 expect(errors).toEqual([]);
});

test('Today ritual progress rolls to zero at midnight IST',async({page})=>{
 await page.clock.install({time:new Date('2026-12-14T18:29:59.000Z')});
 const seed={...baseSeed,dl_habit_day:'2026-12-14',dl_task_day:'2026-12-14',
  dl_habits:Array.from({length:5},(_,i)=>({id:'ritual_'+i,t:'Ritual '+(i+1),done:true})),
  dl_completion_by_date:{'2026-12-14':{tasks:[],habits:Array.from({length:5},(_,i)=>'ritual_'+i)},'2026-12-15':{tasks:[],habits:Array.from({length:5},(_,i)=>'ritual_'+i)}}
 };
 const errors=await boot(page,seed);
 await page.getByRole('button',{name:'Today',exact:true}).click();
 await expect(page.locator('.ring strong')).toHaveText('100%');
 await page.clock.runFor(2000);
 await expect(page.locator('.ring strong')).toHaveText('0%');
 const history=await page.evaluate(()=>JSON.parse(localStorage.getItem('dl_completion_by_date')));
 expect(history['2026-12-14'].habits).toHaveLength(5);
 expect(history['2026-12-15'].habits).toEqual([]);
 await expect(page.locator('.today-progress-copy')).toContainText('0 of 5 rituals done');
 expect(errors).toEqual([]);
});

test('Daylight AI offers explicit confirmation before saving a memory',async({page})=>{
 const errors=await boot(page);
 await page.locator('#dl-chat-panel').evaluate(el=>el.classList.add('open'));
 await expect(page.locator('#dl-chat-engine')).toHaveCount(0);
 await page.locator('#dl-chat-input').fill('Please remember that I prefer concise daily planning.');
 await page.locator('#dl-chat-send').click();
 await expect(page.locator('.dl-chat-proposal')).toContainText('Prefers concise daily planning.');
 await page.getByRole('button',{name:'Confirm & save'}).click();
 await expect(page.locator('#dl-chat-messages')).toContainText('Saved to Daylight memory.');
 await expect(page.locator('#dl-chat-status')).toContainText('Saved');
 expect(errors).toEqual([]);
});

test('Daylight AI requires confirmation before adding a Checklist item',async({page})=>{
 const errors=await boot(page);
 await page.locator('#dl-chat-panel').evaluate(el=>el.classList.add('open'));
 await page.locator('#dl-chat-input').fill('Add milk to my checklist');
 await page.locator('#dl-chat-send').click();
 await expect(page.locator('.dl-chat-proposal')).toContainText('Milk');
 const before=await page.evaluate(()=>window.__daylightInvocations.filter(x=>x.confirmAction).length);
 expect(before).toBe(0);
 await page.getByRole('button',{name:'Confirm & save'}).click();
 await expect(page.locator('#dl-chat-messages')).toContainText('Added to your Checklist: Milk.');
 const confirmed=await page.evaluate(()=>window.__daylightInvocations.find(x=>x.confirmAction));
 expect(confirmed.confirmed).toBe(true);
 expect(confirmed.confirmAction).toMatchObject({type:'add_checklist_item',item:'Milk'});
 expect(errors).toEqual([]);
});


test('Daylight safely renders assistant markdown and treats HTML as text',async({page})=>{
 const errors=await boot(page);
 await page.locator('#dl-chat-panel').evaluate(el=>el.classList.add('open'));
 await page.locator('#dl-chat-input').fill('QA_MARKDOWN_XSS');
 await page.locator('#dl-chat-send').click();
 const messages=page.locator('#dl-chat-messages .dl-chat-row.assistant .dl-chat-msg').last();
 await expect(messages.locator('strong')).toHaveText('Health:');
 await expect(messages.locator('ul li')).toHaveText('item');
 await expect(messages).toContainText('<img src=x onerror=alert(1)>');
 await expect(messages.locator('img')).toHaveCount(0);
 await expect(messages.locator('strong')).toHaveCount(1);
 expect(errors).toEqual([]);
});

test('Daylight chat rows never overlap after reopening saved history on iPhone',async({page})=>{
 await page.setViewportSize({width:390,height:844});
 const errors=await boot(page);
 await page.evaluate(()=>{
  window.__daylightConversations=[{id:'saved-chat-1',user_id:'qa-user',title:'Saved iPhone chat',updated_at:new Date().toISOString(),messages:[
   {id:'saved-1',role:'user',content:'First saved question'},
   {id:'saved-2',role:'assistant',content:'First saved answer'},
   {id:'saved-3',role:'user',content:'Second saved question'},
   {id:'saved-4',role:'assistant',content:'Second saved answer'}
  ]}];
 });
 await page.locator('#dl-chat-launcher').click();
 await expect(page.locator('#dl-chat-messages .dl-chat-row')).toHaveCount(4);
 await page.locator('#dl-chat-input').fill('A new question after reopening');
 await page.locator('#dl-chat-send').click();
 await expect(page.locator('#dl-chat-messages')).toContainText('QA response');
 const rows=page.locator('#dl-chat-messages .dl-chat-row');
 await expect(rows).toHaveCount(6);
 const layout=await rows.evaluateAll(els=>els.map(el=>{const r=el.getBoundingClientRect();return {text:el.querySelector('.dl-chat-msg')?.textContent||'',id:el.dataset.messageId,top:r.top,bottom:r.bottom,left:r.left,right:r.right}}));
 for(let i=0;i<layout.length;i++)for(let j=i+1;j<layout.length;j++){
  const a=layout[i],b=layout[j];
  const intersects=a.left<b.right&&a.right>b.left&&a.top<b.bottom&&a.bottom>b.top;
  expect(intersects,JSON.stringify({a,b})).toBe(false);
 }
 const texts=layout.map(x=>x.text);
 for(const text of ['First saved question','First saved answer','Second saved question','Second saved answer','A new question after reopening','QA response']){
  expect(texts.filter(x=>x===text)).toHaveLength(1);
 }
 expect(new Set(layout.map(x=>x.id)).size).toBe(6);
 expect(await page.locator('#dl-chat-messages').evaluate(el=>getComputedStyle(el).display)).toBe('flex');
 expect(await page.locator('#dl-chat-messages').evaluate(el=>getComputedStyle(el).flexDirection)).toBe('column');
 expect(errors).toEqual([]);
});

test('Daylight AI persists each reply to the signed-in user conversation row',async({page})=>{
 const errors=await boot(page);
 await page.locator('#dl-chat-panel').evaluate(el=>el.classList.add('open'));
 await page.locator('#dl-chat-input').fill('Save this chat to Supabase');
 await page.locator('#dl-chat-send').click();
 await expect(page.locator('#dl-chat-messages')).toContainText('QA response');
 await expect.poll(()=>page.evaluate(()=>window.__daylightConversations?.length||0)).toBe(1);
 const rows=await page.evaluate(()=>window.__daylightConversations);
 expect(rows[0].user_id).toBe('qa-user');
 expect(rows[0].title).toBe('Save this chat to Supabase');
 expect(rows[0].messages.slice(-2).map(({role,content})=>({role,content}))).toEqual([{role:'user',content:'Save this chat to Supabase'},{role:'assistant',content:'QA response'}]);
 expect(errors).toEqual([]);
});

test('Daylight New chat creates a separate conversation and preserves the previous one',async({page})=>{
 const errors=await boot(page);
 await page.locator('#dl-chat-panel').evaluate(el=>el.classList.add('open'));
 await page.locator('#dl-chat-input').fill('First conversation question');
 await page.locator('#dl-chat-send').click();
 await expect.poll(()=>page.evaluate(()=>window.__daylightConversations?.length||0)).toBe(1);
 const firstBefore=await page.evaluate(()=>JSON.stringify(window.__daylightConversations[0]));
 await page.locator('#dl-chat-new').click();
 await expect(page.locator('#dl-chat-messages')).toContainText('What would you like to work on?');
 await expect.poll(()=>page.evaluate(()=>window.__daylightConversations.length)).toBe(1);
 await page.locator('#dl-chat-input').fill('Second conversation question');
 await page.locator('#dl-chat-send').click();
 await expect.poll(()=>page.evaluate(()=>window.__daylightConversations.length)).toBe(2);
 const rows=await page.evaluate(()=>window.__daylightConversations);
 expect(rows[0].id).toBe('qa-conv-1');
 expect(rows[1].id).toBe('qa-conv-2');
 expect(JSON.stringify(rows[0])).toBe(firstBefore);
 expect(rows[1].messages.map(m=>m.content)).toEqual(['Second conversation question','QA response']);
 await page.locator('#dl-chat-history').click();
 await expect(page.locator('#dl-chat-history-panel')).toContainText('First conversation question');
 await expect(page.locator('#dl-chat-history-panel')).toContainText('Second conversation question');
 expect(errors).toEqual([]);
});

test('Daylight AI keeps the simple cloud chat UI and handles a normal request',async({page})=>{
 const errors=await boot(page);
 await expect(page.locator('#dl-chat-launcher')).toBeVisible();
 await page.locator('#dl-chat-panel').evaluate(el=>el.classList.add('open'));
 await expect(page.locator('#dl-chat-engine')).toHaveCount(0);
 await expect(page.locator('#dl-chat-clear')).toHaveCount(0);
 await page.locator('#dl-chat-input').fill('Help me plan today');
 await page.locator('#dl-chat-send').click();
 await expect(page.locator('#dl-chat-messages')).toContainText('QA response');
 await expect(page.locator('#dl-chat-status')).toContainText('Ready');
 expect(errors).toEqual([]);
});


test('Daylight AI requires confirmation before forgetting a saved memory',async({page})=>{
 const errors=await boot(page);
 await page.locator('#dl-chat-panel').evaluate(el=>el.classList.add('open'));
 await page.locator('#dl-chat-input').fill('Please forget my concise daily planning memory.');
 await page.locator('#dl-chat-send').click();
 await expect(page.locator('.dl-chat-proposal')).toContainText('Remove this saved memory: Prefers concise daily planning.');
 await expect(page.locator('.dl-chat-proposal')).toContainText('Forget this saved memory');
 await page.getByRole('button',{name:'Confirm & save'}).click();
 await expect(page.locator('#dl-chat-messages')).toContainText('Removed that saved memory from Daylight.');
 const confirmed=await page.evaluate(()=>window.__daylightInvocations.filter(x=>x.confirmed===true));
 expect(confirmed).toHaveLength(1);
 expect(confirmed[0].confirmAction).toMatchObject({type:'forget_memory',memory_id:'123e4567-e89b-12d3-a456-426614174000'});
 expect(errors).toEqual([]);
});

test('Cancelling a Daylight memory proposal sends no confirmed action',async({page})=>{
 const errors=await boot(page);
 await page.locator('#dl-chat-panel').evaluate(el=>el.classList.add('open'));
 await page.locator('#dl-chat-input').fill('Please remember that I prefer concise daily planning.');
 await page.locator('#dl-chat-send').click();
 await expect(page.locator('.dl-chat-proposal')).toBeVisible();
 await page.getByRole('button',{name:'Cancel'}).click();
 await expect(page.locator('#dl-chat-messages')).toContainText('No changes made.');
 const confirmed=await page.evaluate(()=>window.__daylightInvocations.filter(x=>x.confirmed===true));
 expect(confirmed).toHaveLength(0);
 expect(errors).toEqual([]);
});

test('Daylight AI forget-memory has an authenticated DELETE grant protected by ownership RLS',async()=>{
 const fs=require('fs');
 const path=require('path');
 const migration=fs.readFileSync(path.join(process.cwd(),'supabase/migrations/20261223160000_grant_ai_memories_authenticated_delete.sql'),'utf8');
 const schema=fs.readFileSync(path.join(process.cwd(),'supabase/migrations/202612070001_ai_memories.sql'),'utf8');
 expect(migration.toLowerCase()).toContain('grant delete on public.ai_memories to authenticated');
 expect(migration.toLowerCase()).not.toContain('to anon');
 expect(schema).toContain('for delete to authenticated');
 expect(schema).toContain('using (auth.uid() = user_id)');
});

test('Checklist supports buy and to-do items, filters, completion and clearing without losing existing groceries',async({page})=>{
 const seed={...baseSeed,dl_groceries:[{t:'Buy rice',done:false},{t:'Clear desk',done:false},{t:'Already finished',done:true}]};
 const errors=await boot(page,seed);
 await page.locator('#nav').getByRole('button',{name:'Checklist',exact:true}).click();
 const navState=await page.evaluate(()=>({hash:location.hash,nav:document.querySelector('#nav button.active')?.textContent,view:document.querySelector('#view')?.textContent||''}));
 expect(navState).toMatchObject({hash:'#/checklist',nav:'Checklist'});
 expect(errors).toEqual([]);
 await expect(page.locator('#view')).toContainText('My checklist');
 await expect(page.locator('#view')).toContainText('2 remaining · 1 completed');
 await expect(page.locator('#view')).toContainText('Buy rice');
 await expect(page.locator('#view')).toContainText('Clear desk');
 await expect(page.locator('#view')).not.toContainText('Already finished');
 await page.getByRole('button',{name:/Completed/}).click();
 await expect(page.locator('#view')).toContainText('Already finished');
 await expect(page.locator('#view')).not.toContainText('Buy rice');
 await page.getByRole('button',{name:/All/}).click();
 await expect(page.locator('#view')).toContainText('Buy rice');
 await page.getByRole('button',{name:/To do/}).click();
 await page.getByLabel('New checklist item').fill('Buy detergent');
 await page.getByRole('button',{name:'Add checklist item'}).click();
 await expect(page.locator('#view')).toContainText('Buy detergent');
 await page.locator('[data-checklist-index="0"] input').click();
 await expect(page.locator('#view')).toContainText('2 remaining · 2 completed');
 page.once('dialog',dialog=>dialog.accept());
 await page.getByRole('button',{name:'Clear completed'}).click();
 await expect(page.locator('#view')).not.toContainText('Already finished');
 await expect(page.locator('#view')).not.toContainText('Buy rice');
 await expect(page.locator('#view')).toContainText('Buy detergent');
 const saved=await page.evaluate(()=>JSON.parse(localStorage.getItem('dl_groceries')));
 expect(saved).toEqual([{t:'Clear desk',done:false},{t:'Buy detergent',done:false}]);
 expect(errors).toEqual([]);
});


test('Phase 3 adds weekly pulse, self-care consistency and weekly plan health',async({page})=>{
 const errors=await boot(page);
 await page.getByRole('button',{name:'Today',exact:true}).click();
 await expect(page.locator('.p3-pulse')).toBeVisible();
 await expect(page.locator('.p3-pulse')).toContainText('Habit consistency');
 await page.getByRole('button',{name:'Self-care',exact:true}).click();
 await expect(page.locator('.p3-habit-review')).toBeVisible();
 await expect(page.locator('.p3-habit-days .p3-habit-day')).toHaveCount(7);
 await page.getByRole('button',{name:'Week',exact:true}).click();
 await expect(page.locator('.p3-week-summary')).toBeVisible();
 expect(errors).toEqual([]);
});

test('Phase 3 fitness logs weight history and manual movement records',async({page})=>{
 const errors=await boot(page);
 await page.getByRole('button',{name:'Fitness',exact:true}).click();
 await page.locator('#weightNew').fill('78.4');
 await page.getByRole('button',{name:'Log',exact:true}).click();
 await expect(page.locator('.p3-weight-chart')).toContainText('78.4 kg');
 await page.locator('#fitnessMinutes').fill('30');
 await page.getByRole('button',{name:'Save activity'}).click();
 await expect(page.locator('#view')).toContainText('Walk');
 await expect(page.locator('#view')).toContainText('30 min');
 const saved=await page.evaluate(()=>({
  weight:JSON.parse(localStorage.getItem('dl_weight_history')||'[]'),
  sessions:JSON.parse(localStorage.getItem('dl_fitness_sessions')||'[]'),
  cloudKeys:cloudKeys.filter(x=>['dl_weight_history','dl_fitness_sessions'].includes(x)),
  snapshot:currentPlannerData()
 }));
 expect(saved.weight).toHaveLength(1);
 expect(saved.weight[0].weight).toBe(78.4);
 expect(saved.sessions).toHaveLength(1);
 expect(saved.sessions[0].minutes).toBe(30);
 expect(saved.cloudKeys).toEqual(['dl_weight_history','dl_fitness_sessions']);
 expect(saved.snapshot.dl_weight_history).toHaveLength(1);
 expect(saved.snapshot.dl_fitness_sessions).toHaveLength(1);
 expect(errors).toEqual([]);
});

test('Phase 3 Money Insights includes monthly comparison and downloadable CSV report',async({page})=>{
 const now=new Date(),month=now.getFullYear()+'-'+String(now.getMonth()+1).padStart(2,'0');
 const seed={...baseSeed,dl_expenses:[
  {id:'p3-income',date:month+'-02',type:'Income',amount:1000,category:'Salary',accountId:'cash'},
  {id:'p3-expense',date:month+'-03',type:'Expense',amount:250,category:'Food',accountId:'cash',desc:'Groceries'},
  {id:'p3-transfer',date:month+'-04',type:'Transfer',amount:500,fromAccountId:'cash',toAccountId:'upi',category:'Transfer'}
 ]};
 const errors=await boot(page,seed);
 await page.getByRole('button',{name:'Money',exact:true}).click();
 await page.getByRole('button',{name:'Insights',exact:true}).click();
 await expect(page.locator('.p3-money-report')).toBeVisible();
 await expect(page.locator('.p3-money-report')).toContainText('₹750');
 await expect(page.locator('.p3-money-report')).toContainText('Transfers are excluded');
 const downloadPromise=page.waitForEvent('download');
 await page.getByRole('button',{name:'Export CSV'}).click();
 const download=await downloadPromise;
 expect(download.suggestedFilename()).toBe('daylight-money-'+month+'.csv');
 expect(errors).toEqual([]);
});


test('Daylight V2 shell keeps primary navigation above the workspace on desktop and mobile',async({page})=>{
 const errors=await boot(page);
 await page.setViewportSize({width:1440,height:900});
 const desktop=await page.evaluate(()=>{
  const nav=document.querySelector('#appShell nav');
  const app=document.querySelector('#appShell .app');
  return {position:getComputedStyle(nav).position,direction:getComputedStyle(nav).flexDirection,width:nav.getBoundingClientRect().width,rows:getComputedStyle(app).gridTemplateRows};
 });
 expect(desktop.position).toBe('sticky');
 expect(desktop.direction).toBe('row');
 expect(desktop.width).toBeGreaterThanOrEqual(900);
 expect(desktop.rows.split(' ').length).toBeGreaterThanOrEqual(3);
 await page.setViewportSize({width:390,height:844});
 const mobile=await page.evaluate(()=>{
  const nav=document.querySelector('#appShell nav');
  return {position:getComputedStyle(nav).position,direction:getComputedStyle(nav).flexDirection,scrollWidth:document.documentElement.scrollWidth,viewport:innerWidth};
 });
 expect(mobile.position).toBe('sticky');
 expect(mobile.direction).toBe('row');
 expect(mobile.scrollWidth).toBeLessThanOrEqual(mobile.viewport);
 expect(errors).toEqual([]);
});

test('Phase 4 companion opens as an immersive responsive experience and exits cleanly',async({page})=>{
 const errors=await boot(page);
 await page.locator('#dl-chat-launcher').click();
 const panel=page.locator('#dl-chat-panel');
 await expect(panel).toHaveClass(/open/);
 const toggle=page.getByRole('button',{name:'Meet companion'});
 await expect(toggle).toBeVisible();
 await toggle.click();
 await expect(panel).toHaveClass(/dl-companion-mode/);
 await expect(page.locator('.dl-companion-stage')).toBeVisible();
 await expect(page.locator('.dl-3d-view canvas')).toBeVisible();
 await expect(page.locator('.dl-companion-art')).toBeHidden();
 await page.setViewportSize({width:390,height:844});
 await expect(page.locator('.dl-companion-stage')).toBeVisible();
 const layout=await page.evaluate(()=>({width:document.documentElement.scrollWidth,viewport:innerWidth,stage:document.querySelector('.dl-companion-stage').getBoundingClientRect().width,mode:getComputedStyle(document.querySelector('#dl-chat-panel')).display}));
 expect(layout.width).toBeLessThanOrEqual(layout.viewport);
 expect(layout.stage).toBeLessThanOrEqual(layout.viewport);
 expect(layout.mode).toBe('grid');
 await page.keyboard.press('Escape');
 await expect(panel).not.toHaveClass(/dl-companion-mode/);
 expect(errors).toEqual([]);
});

test('companion exposes device voice controls and reacts empathetically to replies',async({page})=>{
 const errors=await boot(page);
 await page.locator('#dl-chat-launcher').click();
 await page.getByRole('button',{name:'Meet companion'}).click();
 await expect(page.locator('#dl-companion-voice-select')).toBeVisible();
 await expect(page.locator('#dl-companion-mic')).toBeVisible();
 await expect(page.locator('#dl-companion-voice-toggle')).toBeVisible();
 await page.evaluate(()=>{
  const row=document.createElement('div');row.className='dl-chat-row assistant';
  const bubble=document.createElement('div');bubble.className='dl-chat-msg assistant';bubble.textContent='I hear you. That sounds hard. Take your time.';
  row.appendChild(bubble);document.getElementById('dl-chat-messages').appendChild(row);
 });
 await expect(page.locator('.dl-companion-stage')).toHaveAttribute('data-mood','empathetic');
 await expect(page.locator('#dl-companion-greeting')).toHaveText("I'm with you.");
 expect(errors).toEqual([]);
});

test('Daylight chat does not upload a duplicate local planner snapshot',async({page})=>{
 const errors=await boot(page);
 await page.evaluate(()=>{
  localStorage.setItem('dl_notes',JSON.stringify('Private notebook contents must not be sent.'));
  localStorage.setItem('dl_weight',JSON.stringify('79'));
 });
 await page.locator('#dl-chat-panel').evaluate(el=>el.classList.add('open'));
 await page.locator('#dl-chat-input').fill('Help me plan my day.');
 await page.locator('#dl-chat-send').click();
 await expect(page.locator('#dl-chat-messages')).toContainText('QA response');
 const sent=await page.evaluate(()=>window.__daylightInvocations[0]);
 expect(sent).not.toHaveProperty('context');
 expect(JSON.stringify(sent)).not.toContain('Private notebook contents');
 expect(errors).toEqual([]);
});


test('mobile checklist filters remain readable and show a clear selected state',async({page})=>{
 const seed={...baseSeed,dl_groceries:[{t:'Buy rice',done:false},{t:'Clear desk',done:false},{t:'Already finished',done:true}]};
 const errors=await boot(page,seed);
 await page.setViewportSize({width:390,height:844});
 await page.getByRole('button',{name:'Checklist',exact:true}).click();
 const todo=page.getByRole('button',{name:/To do/});
 await expect(todo).toBeVisible();
 const before=await todo.evaluate(el=>({text:getComputedStyle(el).color,bg:getComputedStyle(el).backgroundColor}));
 expect(before.text).not.toBe(before.bg);
 await page.getByRole('button',{name:/Completed/}).click();
 const completed=page.getByRole('button',{name:/Completed/});
 await expect(completed).toHaveAttribute('aria-pressed','true');
 const active=await completed.evaluate(el=>({text:getComputedStyle(el).color,bg:getComputedStyle(el).backgroundColor}));
 expect(active.text).not.toBe(active.bg);
 await expect(page.locator('#view')).toContainText('Already finished');
 expect(errors).toEqual([]);
});

test('mobile Add transaction sheet opens centered above the money shortcut',async({page})=>{
 const errors=await boot(page);
 await page.setViewportSize({width:390,height:844});
 await page.getByRole('button',{name:'Money',exact:true}).click();
 await page.locator('.money-fab').click();
 const backdrop=page.locator('.money-sheet-backdrop'),sheet=page.locator('.money-sheet');
 await expect(sheet).toBeVisible();
 const layout=await page.evaluate(()=>{
  const b=document.querySelector('.money-sheet-backdrop').getBoundingClientRect();
  const s=document.querySelector('.money-sheet').getBoundingClientRect();
  return {backdropTop:b.top,backdropBottom:b.bottom,sheetTop:s.top,sheetBottom:s.bottom,viewport:innerHeight,align:getComputedStyle(document.querySelector('.money-sheet-backdrop')).alignItems};
 });
 expect(layout.align).toBe('center');
 expect(layout.sheetTop).toBeGreaterThanOrEqual(0);
 expect(layout.sheetBottom).toBeLessThanOrEqual(layout.viewport+1);
 expect(layout.sheetTop).toBeGreaterThan(layout.backdropTop);
 await expect(sheet.getByRole('button',{name:'Close transaction form'})).toBeVisible();
 expect(errors).toEqual([]);
});

test('editing an existing Money transaction refreshes the body-level dialog with its values',async({page})=>{
 const now=new Date(),month=now.getFullYear()+'-'+String(now.getMonth()+1).padStart(2,'0');
 const seed={...baseSeed,dl_expenses:[{id:'edit-seed',date:month+'-03',type:'Expense',amount:42,category:'Food',desc:'Lunch',accountId:'cash'}]};
 const errors=await boot(page,seed);
 await page.getByRole('button',{name:'Money',exact:true}).click();
 await page.locator('.money-tx').first().click();
 const portal=page.locator('#moneyPortal');
 await expect(portal.locator('.money-sheet-head')).toContainText('Edit entry');
 await expect(portal.locator('.money-amount-display strong')).toHaveText('42');
 await expect(portal.locator('.money-note')).toHaveValue('Lunch');
 expect(errors).toEqual([]);
});


test('Aira 3D avatar loads automatically, uses the committed VRM asset, and fits mobile',async({page})=>{
 const errors=await boot(page);
 await page.locator('#dl-chat-launcher').click();
 const panel=page.locator('#dl-chat-panel');
 await page.getByRole('button',{name:'Meet companion'}).click();
 await expect(panel).toHaveClass(/dl-companion-mode/);
 const toggle=page.locator('#dl-3d-toggle');
 await expect(toggle).toBeVisible();
 const asset=await page.request.head('/public/models/Aira-Live-VRM0.vrm');
 expect(asset.ok()).toBeTruthy();
 expect(Number(asset.headers()['content-length']||0)).toBeGreaterThan(1024*1024);
 await expect.poll(()=>toggle.textContent(),{timeout:30000}).toBe('Switch to 2D');
 await expect(toggle).toHaveAttribute('aria-pressed','true');
 await expect(page.locator('.dl-3d-view canvas')).toBeVisible();
 await expect(page.locator('.dl-companion-art')).toBeHidden();
 await expect(page.locator('.dl-3d-status')).toContainText('Aira is here');
 await page.setViewportSize({width:1440,height:900});
 const desktop=await page.locator('.dl-3d-view').evaluate(el=>({width:el.getBoundingClientRect().width,height:el.getBoundingClientRect().height}));
 expect(desktop.width).toBeGreaterThanOrEqual(300);
 expect(desktop.height).toBeGreaterThanOrEqual(300);
 await page.setViewportSize({width:390,height:844});
 const layout=await page.evaluate(()=>{
  const panel=document.querySelector('#dl-chat-panel');
  const stage=document.querySelector('.dl-companion-stage');
  const view=document.querySelector('.dl-3d-view');
  const controls=document.querySelector('.dl-3d-controls');
  const rect=view.getBoundingClientRect();
  return {
   viewport:innerWidth,
   scrollWidth:document.documentElement.scrollWidth,
   stageWidth:stage.getBoundingClientRect().width,
   viewWidth:rect.width,
   viewHeight:rect.height,
   controlsVisible:getComputedStyle(controls).display!=='none',
   panelRows:getComputedStyle(panel).gridTemplateRows
  };
 });
 expect(layout.scrollWidth).toBeLessThanOrEqual(layout.viewport);
 expect(layout.stageWidth).toBeLessThanOrEqual(layout.viewport);
 expect(layout.viewWidth).toBeGreaterThanOrEqual(100);
 expect(layout.viewHeight).toBeGreaterThanOrEqual(190);
 expect(layout.controlsVisible).toBeTruthy();
 expect(errors).toEqual([]);
});;

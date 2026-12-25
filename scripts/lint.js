'use strict';
const fs=require('node:fs');
const vm=require('node:vm');
const {execFileSync}=require('node:child_process');
const files=['daily-progress.js','money-core.js','daylight-upgrades.js','daylight-ai.js','daylight-phase3.js','daylight-v2-design.js','daylight-companion.js','daylight-vrm.js','supabase/functions/daylight-chat/planner-context.mjs','api/chat.js','playwright.config.js','tests/e2e/smoke.spec.js','scripts/build.js'];
for(const file of files){
 if(file==='api/chat.js'){
  execFileSync(process.execPath,['--input-type=module','--check'],{input:fs.readFileSync(file,'utf8'),stdio:['pipe','inherit','inherit']});
 }else{
  execFileSync(process.execPath,['--check',file],{stdio:'inherit'});
 }
}
const html=fs.readFileSync('index.html','utf8');
const scripts=[...html.matchAll(/<script(?:\s[^>]*)?>([\s\S]*?)<\/script>/gi)].filter(m=>!/<script\b[^>]*\btype\s*=\s*["']importmap["']/i.test(m[0])).map(m=>m[1]).filter(x=>x.trim());
if(!scripts.length)throw new Error('No inline application script found');
scripts.forEach((source,index)=>new vm.Script(source,{filename:'index.html:inline-script-'+index}));
console.log('Syntax lint passed for '+files.length+' JavaScript files and '+scripts.length+' inline script(s).');

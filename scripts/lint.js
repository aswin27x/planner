'use strict';
const fs=require('node:fs');
const vm=require('node:vm');
const files=['daily-progress.js','money-core.js','daylight-upgrades.js','daylight-ai.js','api/chat.js'];
for(const file of files){new vm.Script(fs.readFileSync(file,'utf8'),{filename:file});}
const html=fs.readFileSync('index.html','utf8');
const scripts=[...html.matchAll(/<script(?:\\s[^>]*)?>([\\s\\S]*?)<\\/script>/gi)].map(m=>m[1]).filter(x=>x.trim());
if(!scripts.length)throw new Error('No inline application script found');
scripts.forEach((source,index)=>new vm.Script(source,{filename:'index.html:inline-script-'+index}));
console.log('Syntax lint passed for '+files.length+' JavaScript files and '+scripts.length+' inline script(s).');

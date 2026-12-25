'use strict';
const fs=require('node:fs');
const required=['index.html','daylight-logo.svg','daily-progress.js','money-core.js','daylight-upgrades.js','daylight-ai.js','daylight-phase3.js','daylight-companion.js','daylight-companion-3d.js'];
for(const file of required)if(!fs.existsSync(file))throw new Error('Missing static app asset: '+file);
const html=fs.readFileSync('index.html','utf8');
for(const file of ['daily-progress.js','money-core.js'])if(!html.includes('/'+file))throw new Error('index.html does not load '+file);
if(!html.includes('daylight-upgrades.js')||!html.includes('daylight-ai.js')||!html.includes('daylight-phase3.js')||!html.includes('daylight-companion-3d.js'))throw new Error('index.html is missing a runtime script');
console.log('Static Daylight build checks passed.');

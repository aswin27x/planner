const fs=require('node:fs');
const required=['index.html','daylight-logo.svg','daily-progress.js','money-core.js','daylight-upgrades.js','daylight-ai.js','daylight-phase3.js','daylight-v2-design.js','daylight-experience.css','daylight-final-design.css'];
for(const file of required)if(!fs.existsSync(file))throw new Error('Missing required Daylight file: '+file);
const html=fs.readFileSync('index.html','utf8');
for(const script of ['daily-progress.js','money-core.js','daylight-upgrades.js','daylight-ai.js','daylight-phase3.js'])if(!html.includes(script))throw new Error('index.html is missing runtime script '+script);
if(fs.existsSync('public/models'))throw new Error('Obsolete model assets remain in the public directory.');
if(html.includes('type="importmap"'))throw new Error('Unused import map remains in index.html');
console.log('Static Daylight build checks passed. Core planner assets and scripts verified.');

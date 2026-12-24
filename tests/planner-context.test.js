'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');

test('weekly planner overview combines task, calendar, habit and checklist records',async()=>{
 const {buildWeeklyOverview}=await import('../supabase/functions/daylight-chat/planner-context.mjs');
 const data={
  dl_tasks:[
   {id:'task-1',t:'Pay electricity',cat:'Personal',date:'2026-12-21'},
   {id:'task-2',t:'Send report',cat:'Business',dueDate:'2026-12-24',done:true},
   {id:'task-3',t:'Old overdue task',date:'2026-12-18'}
  ],
  dl_events:[{title:'Supplier review',date:'2026-12-23'},{title:'Next month',date:'2027-01-03'}],
  dl_habits:[{id:'walk',t:'Walk'},{id:'read',t:'Read'}],
  dl_completion_by_date:{
   '2026-12-21':{tasks:['task-1'],habits:['walk']},
   '2026-12-24':{habits:['read']}
  },
  dl_groceries:[{t:'Milk',done:false},{t:'Rice',done:true}],
  dl_notes:'Private notebook text',
  dl_weight:'79'
 };
 const result=buildWeeklyOverview(data,'2026-12-24','2026-12-21','2026-12-27');
 assert.deepEqual(result.period,{from:'2026-12-21',to:'2026-12-27',days:7});
 assert.equal(result.tasks.scheduled,2);
 assert.equal(result.tasks.completed,2);
 assert.equal(result.tasks.open,0);
 assert.equal(result.tasks.overdue,1);
 assert.equal(result.calendar.count,1);
 assert.equal(result.habits.completed_check_ins,2);
 assert.equal(result.habits.observed_days,4);
 assert.equal(result.habits.possible_check_ins,8);
 assert.equal(result.habits.consistency_percent,25);
 assert.deepEqual(result.checklist.items,['Milk']);
 assert.equal(JSON.stringify(result).includes('Private notebook text'),false);
 assert.equal(JSON.stringify(result).includes('79'),false);
});

test('weekly planner overview defaults to Monday through Sunday in India date context',async()=>{
 const {buildWeeklyOverview}=await import('../supabase/functions/daylight-chat/planner-context.mjs');
 const result=buildWeeklyOverview({},'2026-12-24');
 assert.deepEqual(result.period,{from:'2026-12-21',to:'2026-12-27',days:7});
});

test('weekly planner overview rejects invalid or oversized date ranges',async()=>{
 const {buildWeeklyOverview}=await import('../supabase/functions/daylight-chat/planner-context.mjs');
 assert.match(buildWeeklyOverview({},'2026-12-24','2026-12-27','2026-12-21').error,/on or after/);
 assert.match(buildWeeklyOverview({},'2026-12-24','2026-12-01','2027-01-15').error,/31 days/);
});

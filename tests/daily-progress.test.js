const test=require('node:test');
const assert=require('node:assert/strict');
const {indiaDateKey,nextIndiaMidnight,progress}=require('../daily-progress');

test('date key uses the India calendar date, not UTC date',()=>{
  assert.equal(indiaDateKey(new Date('2026-12-14T18:30:00.000Z')),'2026-12-15');
});

test('next midnight IST rolls over exactly at 00:00 India time',()=>{
  const justBefore=new Date('2026-12-14T18:29:59.999Z');
  const midnight=nextIndiaMidnight(justBefore);
  assert.equal(midnight.toISOString(),'2026-12-14T18:30:00.000Z');
  assert.equal(indiaDateKey(new Date(midnight.getTime()-1)),'2026-12-14');
  assert.equal(indiaDateKey(midnight),'2026-12-15');
});

test('empty day is 0 percent and past-date tasks are excluded',()=>{
  const result=progress(
    [{id:'yesterday',dueDate:'2026-12-14'}],
    [{id:'water'}],
    {'2026-12-14':{tasks:['yesterday'],habits:['water']}},
    '2026-12-15'
  );
  assert.equal(result.total,1);
  assert.equal(result.done,0);
  assert.equal(result.percent,0);
  const empty=progress([],[],{},'2026-12-15');
  assert.equal(empty.total,0);
  assert.equal(empty.percent,0);
});

test('five completed rituals are archived on day 1 and day 2 starts at zero percent',()=>{
  const habits=Array.from({length:5},(_,i)=>({id:'ritual_'+i,done:true}));
  const completionByDate={'2026-12-14':{tasks:[],habits:habits.map(h=>h.id)}};
  const changed=require('../daily-progress').rolloverDay(habits,completionByDate,'2026-12-14','2026-12-15');
  assert.equal(changed,true);
  assert.deepEqual(completionByDate['2026-12-14'].habits,habits.map(h=>h.id));
  assert.deepEqual(completionByDate['2026-12-15'],{tasks:[],habits:[]});
  assert.ok(habits.every(h=>h.done===false));
  const result=progress([],habits,completionByDate,'2026-12-15');
  assert.equal(result.doneHabits,0);
  assert.equal(result.percent,0);
});

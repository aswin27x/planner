const test=require('node:test');
const assert=require('node:assert/strict');
const core=require('../daylight-phase3');

test('monthly totals ignore transfers and calculate net recorded cash flow',()=>{
 const rows=[
  {date:'2026-12-02',type:'Income',amount:1000},
  {date:'2026-12-03',type:'Expense',amount:250},
  {date:'2026-12-04',type:'Transfer',amount:500},
  {date:'2026-11-02',type:'Income',amount:800},
  {date:'2026-11-03',type:'Expense',amount:300}
 ];
 assert.deepEqual(core.monthTotals(rows,'2026-12'),{income:1000,expense:250,net:750});
 const compare=core.monthComparison(rows,'2026-12');
 assert.equal(compare.previous,'2026-11');
 assert.equal(compare.current.net,750);
 assert.equal(compare.prior.net,500);
 assert.equal(compare.change.expense,-16.666666666666664);
});

test('spending summary calculates category ranking and full historical-month daily average',()=>{
 const rows=[
  {date:'2026-11-01',type:'Expense',amount:100,category:'Food'},
  {date:'2026-11-02',type:'Expense',amount:200,category:'Transport'},
  {date:'2026-11-03',type:'Expense',amount:50,category:'Food'},
  {date:'2026-11-04',type:'Transfer',amount:999,category:'Transfer'}
 ];
 const result=core.spendingSummary(rows,'2026-11',new Date('2026-12-15T10:00:00'));
 assert.equal(result.total,350);
 assert.equal(result.transactionCount,3);
 assert.equal(result.topCategory.name,'Transport');
 assert.equal(result.topCategory.amount,200);
 assert.equal(result.averagePerElapsedDay,350/30);
});

test('habit weekly summary includes empty days and calculates consistency',()=>{
 const habits=[{id:'water'},{id:'walk'}];
 const history={
  '2026-12-17':{habits:['water']},
  '2026-12-18':{habits:['water','walk']},
  '2026-12-19':{habits:['walk']}
 };
 const result=core.habitWeeklySummary(habits,history,'2026-12-19',3);
 assert.equal(result.completed,4);
 assert.equal(result.possible,6);
 assert.equal(result.consistency,67);
 assert.deepEqual(result.daily.map(x=>x.done),[1,2,1]);
});

test('weekly plan summary counts completed and high-priority open tasks',()=>{
 const tasks=[
  {id:'a',dueDate:'2026-12-21',priority:'high'},
  {id:'b',dueDate:'2026-12-22',priority:'normal'},
  {id:'c',dueDate:'2026-12-28',priority:'high'}
 ];
 const result=core.weeklyPlanSummary(tasks,{'2026-12-21':{tasks:['a']}},['2026-12-21','2026-12-22']);
 assert.deepEqual(result,{scheduled:2,completed:1,open:1,percent:50,highPriority:0});
});

test('weight trend rejects invalid dates and sorts valid history',()=>{
 const result=core.weightTrend([
  {date:'2026-12-20',weight:78.4},
  {date:'2026-12-18',weight:79},
  {date:'2026-02-30',weight:77},
  {date:'2026-12-19',weight:-2}
 ]);
 assert.equal(result.first.weight,79);
 assert.equal(result.latest.weight,78.4);
 assert.ok(Math.abs(result.change+0.6)<1e-9);
});

test('fitness summary counts only valid sessions in the last seven days',()=>{
 const rows=[
  {date:'2026-12-13',type:'Walk',minutes:30},
  {date:'2026-12-14',type:'Strength',minutes:20},
  {date:'2026-12-20',type:'Walk',minutes:15},
  {date:'2026-12-12',type:'Cardio',minutes:45},
  {date:'2026-12-19',type:'Rest',minutes:0}
 ];
 assert.deepEqual(core.fitnessSummary(rows,'2026-12-20'),{
  sessions:2,minutes:35,days:2,types:[{type:'Strength',count:1},{type:'Walk',count:1}]
 });
});

test('CSV export quotes values and neutralises spreadsheet formulas',()=>{
 const csv=core.buildMoneyCsv([{date:'2026-12-02',type:'Expense',desc:'=HYPERLINK("bad")',category:'Food, snacks',amount:12.5}], '2026-12');
 assert.match(csv,/"Date","Type","Description","Category","Subcategory","Account","Amount"/);
 assert.match(csv,/"'=HYPERLINK\(""bad""\)","Food, snacks"/);
 assert.match(csv,/"12.50"/);
});

test('date validation rejects impossible calendar dates',()=>{
 assert.equal(core.validDate('2026-12-23'),true);
 assert.equal(core.validDate('2026-02-30'),false);
 assert.equal(core.validDate('23-12-2026'),false);
});

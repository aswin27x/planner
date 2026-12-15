(function(root,factory){
  const api=factory();
  if(typeof module!=='undefined'&&module.exports)module.exports=api;
  if(root)root.DaylightDailyProgress=api;
})(typeof globalThis!=='undefined'?globalThis:this,function(){
  const TIME_ZONE='Asia/Kolkata';
  function indiaDateKey(instant=new Date()){
    return new Intl.DateTimeFormat('en-CA',{timeZone:TIME_ZONE}).format(instant);
  }
  function nextIndiaMidnight(instant=new Date()){
    const parts=new Intl.DateTimeFormat('en-CA',{timeZone:TIME_ZONE,year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(instant);
    const value=type=>Number(parts.find(part=>part.type===type).value);
    const nextUtcDay=Date.UTC(value('year'),value('month')-1,value('day')+1);
    return new Date(nextUtcDay-330*60*1000);
  }
  function msUntilNextIndiaMidnight(instant=new Date()){
    return Math.max(1,nextIndiaMidnight(instant).getTime()-instant.getTime());
  }
  function rolloverDay(habits=[],completionByDate={},oldDate,newDate){
    if(!oldDate||!newDate||oldDate===newDate)return false;
    const ensure=date=>{
      if(!completionByDate[date]||typeof completionByDate[date]!=='object')completionByDate[date]={tasks:[],habits:[]};
      if(!Array.isArray(completionByDate[date].tasks))completionByDate[date].tasks=[];
      if(!Array.isArray(completionByDate[date].habits))completionByDate[date].habits=[];
      return completionByDate[date];
    };
    const finished=ensure(oldDate);
    habits.forEach(habit=>{
      if(habit&&habit.id&&habit.done&&!finished.habits.includes(habit.id))finished.habits.push(habit.id);
      if(habit)habit.done=false;
    });
    completionByDate[newDate]={tasks:[],habits:[]};
    return true;
  }
  function progress(tasks=[],habits=[],completionByDate={},dateKey=indiaDateKey()){
    const record=completionByDate&&completionByDate[dateKey]||{};
    const doneTasksSet=new Set(Array.isArray(record.tasks)?record.tasks:[]);
    const doneHabitsSet=new Set(Array.isArray(record.habits)?record.habits:[]);
    const scheduledTasks=tasks.filter(task=>task&&task.dueDate===dateKey);
    const doneTasks=scheduledTasks.filter(task=>task.id&&doneTasksSet.has(task.id)).length;
    const doneHabits=habits.filter(habit=>habit&&habit.id&&doneHabitsSet.has(habit.id)).length;
    const totalTasks=scheduledTasks.length,totalHabits=habits.length,total=totalTasks+totalHabits,done=doneTasks+doneHabits;
    return {dateKey,totalTasks,totalHabits,total,doneTasks,doneHabits,done,percent:total?Math.round(done/total*100):0};
  }
  return {indiaDateKey,nextIndiaMidnight,msUntilNextIndiaMidnight,rolloverDay,progress};
});

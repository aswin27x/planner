export function validPlannerDate(value) {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return null;
  const date = new Date(value + "T00:00:00Z");
  return Number.isNaN(date.getTime()) || date.toISOString().slice(0, 10) !== value ? null : value;
}

export function addPlannerDays(value, amount) {
  const date = new Date(value + "T00:00:00Z");
  date.setUTCDate(date.getUTCDate() + amount);
  return date.toISOString().slice(0, 10);
}

export function taskDueDate(task) {
  return validPlannerDate(task?.dueDate) || validPlannerDate(task?.date) || validPlannerDate(task?.day);
}

function mondayOf(value) {
  const day = new Date(value + "T00:00:00Z").getUTCDay();
  return addPlannerDays(value, -(day + 6) % 7);
}

export function isPlannerTaskCompleted(task, date, history) {
  if (task?.done === true) return true;
  const ids = history?.[date]?.tasks;
  return !!task?.id && Array.isArray(ids) && ids.includes(task.id);
}

export function buildWeeklyOverview(data = {}, today, fromDate, toDate) {
  const anchor = validPlannerDate(today) || new Date().toISOString().slice(0, 10);
  if (fromDate && !validPlannerDate(fromDate)) return { error: "from_date must be a valid YYYY-MM-DD date." };
  if (toDate && !validPlannerDate(toDate)) return { error: "to_date must be a valid YYYY-MM-DD date." };
  const from = validPlannerDate(fromDate) || mondayOf(anchor);
  const to = validPlannerDate(toDate) || addPlannerDays(from, 6);
  if (to < from) return { error: "The end date must be on or after the start date." };
  const span = Math.round((Date.parse(to + "T00:00:00Z") - Date.parse(from + "T00:00:00Z")) / 86400000) + 1;
  if (span > 31) return { error: "Choose a date range of 31 days or fewer." };

  const tasks = (Array.isArray(data.dl_tasks) ? data.dl_tasks : []).filter(x => x && typeof x === "object");
  const events = (Array.isArray(data.dl_events) ? data.dl_events : []).filter(x => x && typeof x === "object");
  const habits = (Array.isArray(data.dl_habits) ? data.dl_habits : []).filter(x => x && typeof x === "object");
  const checklist = Array.isArray(data.dl_groceries) ? data.dl_groceries : [];
  const history = data.dl_completion_by_date && typeof data.dl_completion_by_date === "object" ? data.dl_completion_by_date : {};
  const datedTasks = tasks.map(task => ({ task, date: taskDueDate(task) })).filter(x => x.date);
  const scheduled = datedTasks.filter(x => x.date >= from && x.date <= to);
  const completed = scheduled.filter(x => isPlannerTaskCompleted(x.task, x.date, history));
  const open = scheduled.filter(x => !isPlannerTaskCompleted(x.task, x.date, history));
  const overdue = datedTasks.filter(x => x.date < anchor && !isPlannerTaskCompleted(x.task, x.date, history));
  const inRangeEvents = events.filter(event => {
    const date = validPlannerDate(event.date);
    return date && date >= from && date <= to;
  }).sort((a, b) => String(a.date).localeCompare(String(b.date)));

  const observedEnd = to < anchor ? to : anchor;
  const observedDays = observedEnd < from ? 0 : Math.round((Date.parse(observedEnd + "T00:00:00Z") - Date.parse(from + "T00:00:00Z")) / 86400000) + 1;
  let completedHabitChecks = 0;
  for (let offset = 0; offset < observedDays; offset++) {
    const date = addPlannerDays(from, offset);
    const ids = Array.isArray(history[date]?.habits) ? history[date].habits : [];
    completedHabitChecks += habits.filter(habit => {
      if (date === anchor && habit.done === true) return true;
      return !!habit.id && ids.includes(habit.id);
    }).length;
  }
  const possibleHabitChecks = habits.length * observedDays;
  const pendingChecklist = checklist.filter(item => item && !item.done);

  const summarizeTask = ({ task, date }) => ({
    title: String(task.t || task.title || "Untitled task").slice(0, 120),
    date,
    category: String(task.cat || task.category || "Uncategorised").slice(0, 40),
    priority: String(task.priority || "normal").slice(0, 20),
    status: isPlannerTaskCompleted(task, date, history) ? "completed" : "pending",
  });

  return {
    period: { from, to, days: span },
    tasks: {
      scheduled: scheduled.length,
      completed: completed.length,
      open: open.length,
      overdue: overdue.length,
      completion_percent: scheduled.length ? Math.round(completed.length / scheduled.length * 100) : 0,
      open_items: open.slice(0, 30).map(summarizeTask),
      overdue_items: overdue.slice(0, 20).map(summarizeTask),
    },
    calendar: {
      count: inRangeEvents.length,
      events: inRangeEvents.slice(0, 40).map(event => ({
        title: String(event.title || "Untitled event").slice(0, 120),
        date: event.date,
      })),
    },
    habits: {
      total: habits.length,
      observed_days: observedDays,
      completed_check_ins: completedHabitChecks,
      possible_check_ins: possibleHabitChecks,
      consistency_percent: possibleHabitChecks ? Math.round(completedHabitChecks / possibleHabitChecks * 100) : 0,
    },
    checklist: {
      remaining: pendingChecklist.length,
      items: pendingChecklist.slice(0, 40).map(item => String(item.t || item.title || "").slice(0, 120)),
    },
  };
}

// Contract: tasks are already validated Task objects; query is a string.
export function searchOpen(tasks, query) {
  const needle = query.trim().toLowerCase();
  return tasks.filter(
    (task) => task.done === false && task.title.toLowerCase().includes(needle),
  );
}

export function summarize(tasks) {
  return tasks.reduce(
    (summary, task) => ({
      total: summary.total + 1,
      done: summary.done + (task.done ? 1 : 0),
    }),
    { total: 0, done: 0 },
  );
}

export function sortById(tasks) {
  return tasks.toSorted((left, right) => left.id - right.id);
}

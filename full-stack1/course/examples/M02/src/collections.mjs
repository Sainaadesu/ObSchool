export function uniqueByScan(ids) {
  let unique = [];
  let comparisons = 0;
  for (const id of ids) {
    let found = false;
    for (const known of unique) {
      comparisons += 1;
      if (known === id) {
        found = true;
        break;
      }
    }
    if (!found) unique = [...unique, id];
  }
  return { unique, comparisons };
}

export function uniqueBySet(ids) {
  return [...new Set(ids)];
}

export function indexLastTask(tasks) {
  return new Map(tasks.map((task) => [task.id, task]));
}

export function openTasks(tasks) {
  return tasks.filter((task) => task.done === false);
}

export function titles(tasks) {
  return tasks.map((task) => task.title);
}

export class TitleLabeler {
  constructor(prefix) {
    this.prefix = prefix;
  }

  format(task) {
    return `${this.prefix}: ${task.title}`;
  }
}

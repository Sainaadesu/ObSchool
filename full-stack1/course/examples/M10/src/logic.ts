export type Task = Readonly<{ id: number; title: string; done: boolean }>;
export function normalizeQuery(value: string): string {
  return value.trim().toLowerCase();
}
export function filterTitles(tasks: readonly Task[], query: string): readonly Task[] {
  const needle = normalizeQuery(query);
  return tasks.filter((task) => task.title.toLowerCase().includes(needle));
}
export function taskLabel(task: Task): string {
  return `${task.title} — ${task.done ? "Дууссан" : "Хийх"}`;
}

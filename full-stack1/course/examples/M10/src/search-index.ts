import { normalizeQuery, type Task } from "./logic.ts";
export type TitleIndex = readonly Readonly<{ task: Task; normalizedTitle: string }>[];
export function buildTitleIndex(tasks: readonly Task[]): TitleIndex {
  return tasks.map((task) => ({ task, normalizedTitle: task.title.toLowerCase() }));
}
export function searchTitleIndex(index: TitleIndex, query: string): readonly Task[] {
  const needle = normalizeQuery(query);
  return index.filter((entry) => entry.normalizedTitle.includes(needle)).map((entry) => entry.task);
}

import { z } from 'zod';

export type Task = Readonly<{ id: number; title: string; done: boolean }>;

export function renameTask(task: Task, title: string): Task {
  return { ...task, title };
}

export type LoadState =
  | { status: 'loading' }
  | { status: 'error'; message: string }
  | { status: 'success'; tasks: readonly Task[] };

export function describeLoad(state: LoadState): string {
  switch (state.status) {
    case 'loading': return 'Уншиж байна';
    case 'error': return state.message;
    case 'success': return `${state.tasks.length} ажил`;
  }
}

export const TaskSchema = z.object({
  id: z.number().int().positive(),
  title: z.string().trim().min(1).max(80),
  done: z.boolean()
});

export function parseTask(input: unknown) {
  return TaskSchema.safeParse(input);
}

export function firstOrNull<T>(items: readonly T[]): T | null {
  return items[0] ?? null;
}

import { describeLoad, renameTask, type Task } from './core.js';

// This function is compiled, never called. Each expected type error is deliberate.
export function checkTypeErrors(task: Task): void {
  // @ts-expect-error: a numeric title is not a string.
  renameTask(task, 42);
  // @ts-expect-error: readonly fields cannot be assigned through this type.
  task.done = true;
  // @ts-expect-error: loading state has no tasks field.
  describeLoad({ status: 'loading', tasks: [] });
}

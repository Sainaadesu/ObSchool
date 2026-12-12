import { AppError } from "./errors.mjs";
export const SEED_TASKS = Object.freeze([
  Object.freeze({ id: 11, title: "Ном унших", done: false }),
  Object.freeze({ id: 22, title: "Код бичих", done: true }),
]);

// Trusted local seed; external request values are validated before create().
export function createMemoryRepository({
  seed = SEED_TASKS,
  capacity = 100,
} = {}) {
  let tasks = seed.map((task) => ({ ...task }));
  let nextId = Math.max(0, ...tasks.map((task) => task.id)) + 1;
  return {
    async findAll() {
      return tasks.map((task) => ({ ...task }));
    },
    async findById(id) {
      const task = tasks.find((candidate) => candidate.id === id);
      return task ? { ...task } : undefined;
    },
    async create(input) {
      if (tasks.length >= capacity || !Number.isSafeInteger(nextId)) {
        throw new AppError(
          409,
          "DEMO_CAPACITY",
          "Энэ demo-д шинэ ажил нэмэх хязгаар хүрсэн.",
        );
      }
      const task = { id: nextId, title: input.title, done: input.done };
      tasks = [...tasks, task];
      nextId += 1;
      return { ...task };
    },
  };
}

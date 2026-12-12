import { AppError } from "./errors.mjs";
export function createTaskService(repository) {
  return {
    async list({ q, done, sort, offset, limit }) {
      const all = await repository.findAll();
      const needle = q.toLowerCase();
      const matches = all.filter(
        (task) =>
          task.title.toLowerCase().includes(needle) &&
          (done === undefined || task.done === done),
      );
      const ordered = matches.toSorted((left, right) =>
        sort === "-id" ? right.id - left.id : left.id - right.id,
      );
      return {
        items: ordered.slice(offset, offset + limit),
        pagination: { offset, limit, total: matches.length },
      };
    },
    async getById(id) {
      const task = await repository.findById(id);
      if (!task) throw new AppError(404, "NOT_FOUND", "Ажил олдсонгүй.");
      return task;
    },
    async create({ title }) {
      return repository.create({ title, done: false });
    },
  };
}

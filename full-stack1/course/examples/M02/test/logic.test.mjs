import { expect, test } from "vitest";
import { searchOpen, sortById, summarize } from "../src/selectors.mjs";
import { parseTask } from "../src/task-input.mjs";
import {
  uniqueByScan,
  uniqueBySet,
  indexLastTask,
  openTasks,
  titles,
  TitleLabeler,
} from "../src/collections.mjs";

const tasks = Object.freeze([
  Object.freeze({ id: 22, title: "Код бичих", done: true }),
  Object.freeze({ id: 11, title: "Ном унших", done: false }),
  Object.freeze({ id: 33, title: "Ном унших", done: false }),
]);

test("search trims, ignores case and preserves duplicate titles", () => {
  expect(searchOpen(tasks, " НОМ ").map((task) => task.id)).toEqual([11, 33]);
  expect(searchOpen(tasks, "код")).toEqual([]);
  expect(searchOpen(tasks, " ")).toHaveLength(2);
  expect(searchOpen([], "ном")).toEqual([]);
});
test("summary and numeric sort leave input unchanged", () => {
  expect(summarize(tasks)).toEqual({ total: 3, done: 1 });
  expect(summarize([])).toEqual({ total: 0, done: 0 });
  expect(sortById(tasks).map((task) => task.id)).toEqual([11, 22, 33]);
  expect(tasks.map((task) => task.id)).toEqual([22, 11, 33]);
});
test("false is a valid boolean and only selected fields are returned", () => {
  const raw = '{"id":11,"title":" Ном унших ","done":false,"extra":1}';
  expect(parseTask(raw)).toEqual({ id: 11, title: "Ном унших", done: false });
  expect(parseTask('{"id":11,"title":"Код","done":true}').done).toBe(true);
});
test("malformed JSON and invalid task shapes are rejected", () => {
  expect(() => parseTask("{broken")).toThrow(SyntaxError);
  for (const candidate of [null, [], 1, "text", false]) {
    expect(() => parseTask(JSON.stringify(candidate))).toThrow(TypeError);
  }
});
test("invalid task fields cannot cross the input boundary", () => {
  const valid = { id: 11, title: "Ном унших", done: false };
  const invalidFields = [
    { id: 0 },
    { id: -1 },
    { id: 1.5 },
    { id: "11" },
    { id: Number.MAX_SAFE_INTEGER + 1 },
    { title: null },
    { title: " " },
    { done: "false" },
    { done: null },
    { done: undefined },
  ];
  for (const fields of invalidFields) {
    expect(() => parseTask(JSON.stringify({ ...valid, ...fields }))).toThrow(
      TypeError,
    );
  }
});
test("deduplication policies and comparison counts are explicit", () => {
  expect(uniqueByScan([11, 22, 11, 33])).toEqual({
    unique: [11, 22, 33],
    comparisons: 4,
  });
  expect(uniqueByScan([11, 22, 33, 44]).comparisons).toBe(6);
  expect(uniqueByScan([])).toEqual({ unique: [], comparisons: 0 });
  expect(uniqueBySet([11, 22, 11, 33])).toEqual([11, 22, 33]);
  expect(uniqueBySet([])).toEqual([]);
  const replacement = { id: 11, title: "Шинэ нэр", done: true };
  expect(indexLastTask([...tasks, replacement]).get(11)).toBe(replacement);
  expect(indexLastTask([]).has(11)).toBe(false);
});
test("composition and class produce labels without changing tasks", () => {
  expect(titles(openTasks(tasks))).toEqual(["Ном унших", "Ном унших"]);
  expect(titles(openTasks([]))).toEqual([]);
  const labeler = new TitleLabeler("Сурах");
  expect(labeler.format(tasks[1])).toBe("Сурах: Ном унших");
  expect(tasks[1].title).toBe("Ном унших");
});

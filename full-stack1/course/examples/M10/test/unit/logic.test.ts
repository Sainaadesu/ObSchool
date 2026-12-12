import { expect, test } from "vitest";
import { filterTitles, normalizeQuery, taskLabel } from "../../src/logic";
import { createTimedCache } from "../../src/cache";
import { buildTitleIndex, searchTitleIndex } from "../../src/search-index";

test("case-insensitive search preserves duplicates and the input", () => {
  const tasks = Object.freeze([
    Object.freeze({ id: 11, title: "Ном", done: false }),
    Object.freeze({ id: 22, title: "Ном", done: true }),
    Object.freeze({ id: 33, title: "Код", done: false }),
  ]);
  expect(normalizeQuery(" НОМ ")).toBe("ном");
  expect(filterTitles(tasks, " НОМ ").map((task) => task.id)).toEqual([11, 22]);
  expect(filterTitles(tasks, "")).toHaveLength(3);
  expect(filterTitles([], "ном")).toEqual([]);
  expect(tasks[0].title).toBe("Ном");
  expect(taskLabel(tasks[0])).toBe("Ном — Хийх");
  expect(taskLabel(tasks[1])).toBe("Ном — Дууссан");
});

test("pre-normalized search has identical results and is rebuilt after data changes", () => {
  const initial = [{ id: 11, title: "Ном", done: false }, { id: 22, title: "Код", done: true }];
  const index = buildTitleIndex(initial);
  expect(searchTitleIndex(index, " НОМ ")).toEqual(filterTitles(initial, " НОМ "));
  expect(searchTitleIndex(index, "")).toEqual(initial);
  expect(searchTitleIndex(buildTitleIndex([]), "ном")).toEqual([]);
  const next = [{ ...initial[0], title: "SQL" }, initial[1]];
  expect(searchTitleIndex(index, "SQL")).toEqual([]);
  expect(searchTitleIndex(buildTitleIndex(next), "SQL").map((task) => task.id)).toEqual([11]);
});

test("TTL boundary, invalidation and falsy cached values are explicit", () => {
  let clock = 100;
  const cache = createTimedCache<number>(10, () => clock);
  expect(cache.get("missing")).toBeUndefined();
  cache.set("owner:1:q:ном", 0);
  clock = 109;
  expect(cache.get("owner:1:q:ном")).toBe(0);
  clock = 110;
  expect(cache.get("owner:1:q:ном")).toBeUndefined();
  cache.set("a", 1); cache.set("b", 2); cache.invalidate("a");
  expect(cache.get("a")).toBeUndefined();
  expect(cache.get("b")).toBe(2);
  cache.clear();
  expect(cache.get("b")).toBeUndefined();
  const immediate = createTimedCache<number>(0);
  immediate.set("a", 1);
  expect(immediate.get("a")).toBeUndefined();
  for (const ttl of [-1, Infinity, NaN]) expect(() => createTimedCache(ttl)).toThrow(RangeError);
});

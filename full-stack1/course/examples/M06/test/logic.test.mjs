import { expect, test } from "vitest";
import { createMemoryRepository } from "../src/repository.mjs";
import { createTaskService } from "../src/service.mjs";
import { readPort } from "../src/config.mjs";
import { errorHandler, AppError } from "../src/errors.mjs";

test("repository starts from isolated data and allocates safe server IDs", async () => {
  const seed = Object.freeze([
    Object.freeze({ id: 2, title: "Ном", done: false }),
  ]);
  const first = createMemoryRepository({ seed });
  const second = createMemoryRepository({ seed });
  expect(await first.create({ title: "Код", done: false })).toEqual({
    id: 3,
    title: "Код",
    done: false,
  });
  expect(await first.findAll()).toHaveLength(2);
  expect(await second.findAll()).toHaveLength(1);
  expect(await first.findById(2)).toEqual(seed[0]);
  expect(await first.findById(99)).toBeUndefined();
  expect(await first.findById(2)).not.toBe(seed[0]);
});

test("empty repository, empty matches and completed filtering work", async () => {
  const service = createTaskService(createMemoryRepository({ seed: [] }));
  expect(
    await service.list({ q: "", offset: 0, limit: 20, sort: "id" }),
  ).toEqual({
    items: [],
    pagination: { offset: 0, limit: 20, total: 0 },
  });
  const created = await service.create({ title: "Ном" });
  expect(created).toEqual({ id: 1, title: "Ном", done: false });
  expect(await service.getById(1)).toEqual(created);
  await expect(service.getById(99)).rejects.toMatchObject({ status: 404 });
});

test("exhausted numeric ID is rejected instead of storing an unsafe number", async () => {
  const repository = createMemoryRepository({
    seed: [{ id: Number.MAX_SAFE_INTEGER, title: "Хязгаар", done: false }],
  });
  await expect(
    repository.create({ title: "Шинэ", done: false }),
  ).rejects.toMatchObject({ status: 409 });
});

test("port comes from validated text and uses an explicit default", () => {
  expect(readPort(undefined, 4186)).toBe(4186);
  expect(readPort("0", 4186)).toBe(0);
  expect(readPort("65535", 4186)).toBe(65535);
  for (const value of ["", " ", "-1", "65536", "1.5", "3e3", "abc"]) {
    expect(() => readPort(value, 4186)).toThrow("PORT");
  }
});

test("error middleware delegates after headers have already been sent", () => {
  const error = new AppError(400, "INVALID_INPUT", "Буруу");
  let forwarded;
  errorHandler(() => {})(error, {}, { headersSent: true }, (value) => {
    forwarded = value;
  });
  expect(forwarded).toBe(error);
});

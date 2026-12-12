import { expect, test } from "vitest";
import { createServer } from "node:http";
import { createApp } from "../src/app.mjs";
import { createMemoryRepository } from "../src/repository.mjs";

async function withApi(options, run) {
  const server = createServer(createApp({ log: () => {}, ...options }));
  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  const base = `http://127.0.0.1:${server.address().port}`;
  try {
    await run(base);
  } finally {
    await new Promise((resolve, reject) =>
      server.close((error) => (error ? reject(error) : resolve())),
    );
  }
}

test("q filters titles without changing the full collection", async () => {
  await withApi({}, async (base) => {
    const response = await fetch(
      `${base}/api/tasks?q=${encodeURIComponent("ном")}`,
    );
    expect(response.status).toBe(200);
    const body = await response.json();
    expect(body.data.map((task) => task.id)).toEqual([11]);
    const all = await fetch(`${base}/api/tasks`).then((result) =>
      result.json(),
    );
    expect(all.data).toHaveLength(2);
  });
});

test("list has stable envelope, numeric order and filtered pagination total", async () => {
  await withApi({}, async (base) => {
    const response = await fetch(`${base}/api/tasks?sort=-id&limit=1&offset=0`);
    const body = await response.json();
    expect(body).toEqual({
      success: true,
      data: [{ id: 22, title: "Код бичих", done: true }],
      error: null,
      pagination: { offset: 0, limit: 1, total: 2 },
    });
    expect(response.headers.get("content-type")).toMatch(/application\/json/);
    expect(response.headers.get("x-powered-by")).toBeNull();
    expect(response.headers.get("x-content-type-options")).toBe("nosniff");
    const filtered = await fetch(`${base}/api/tasks?done=false&offset=1`).then(
      (result) => result.json(),
    );
    expect(filtered.data).toEqual([]);
    expect(filtered.pagination.total).toBe(1);
    const completed = await fetch(`${base}/api/tasks?done=true`).then(
      (result) => result.json(),
    );
    expect(completed.data.map((task) => task.id)).toEqual([22]);
  });
});

test("detail separates invalid ID from a valid but absent ID", async () => {
  await withApi({}, async (base) => {
    const found = await fetch(`${base}/api/tasks/11`);
    expect(found.status).toBe(200);
    expect((await found.json()).data.done).toBe(false);
    expect((await fetch(`${base}/api/tasks/999`)).status).toBe(404);
    for (const id of ["abc", "0", "-1", "1.2", "9007199254740992"]) {
      expect((await fetch(`${base}/api/tasks/${id}`)).status).toBe(400);
    }
  });
});

test("invalid, repeated and unknown query inputs are rejected", async () => {
  await withApi({}, async (base) => {
    for (const query of [
      "limit=",
      "limit=0",
      "limit=51",
      "limit=1.5",
      "limit=Infinity",
      "offset=-1",
      "offset=9007199254740992",
      "sort=title",
      "limit=1&limit=2",
      "done=0",
      "done=FALSE",
      "unexpected=x",
      `q=${"a".repeat(81)}`,
    ]) {
      const response = await fetch(`${base}/api/tasks?${query}`);
      expect(response.status, query).toBe(400);
      expect((await response.json()).error.code).toBe("INVALID_INPUT");
    }
  });
});

test("POST creates exactly selected fields with server-owned id and done", async () => {
  await withApi({}, async (base) => {
    const response = await fetch(`${base}/api/tasks`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title: " Алхах " }),
    });
    expect(response.status).toBe(201);
    const body = await response.json();
    expect(body.data).toEqual({ id: 23, title: "Алхах", done: false });
    expect(body.pagination).toBeNull();
    expect(response.headers.get("location")).toBe("/api/tasks/23");
    expect(
      (await fetch(`${base}/api/tasks`).then((result) => result.json())).data,
    ).toHaveLength(3);
  });
});

test("invalid body fields do not write data", async () => {
  await withApi({}, async (base) => {
    for (const body of [
      {},
      { title: " " },
      { title: 1 },
      { title: "a".repeat(81) },
      { title: "Ном", id: 99 },
      { title: "Ном", done: true },
    ]) {
      const response = await fetch(`${base}/api/tasks`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      expect(response.status).toBe(400);
    }
    const all = await fetch(`${base}/api/tasks`).then((result) =>
      result.json(),
    );
    expect(all.pagination.total).toBe(2);
  });
});

test("parser, size and media type failures use safe envelopes", async () => {
  await withApi({}, async (base) => {
    const cases = [
      { body: "{broken", type: "application/json", status: 400 },
      {
        body: JSON.stringify({ title: "a".repeat(2000) }),
        type: "application/json",
        status: 413,
      },
      { body: "title=Nom", type: "text/plain", status: 415 },
      { body: "{}", type: "application/json; charset=iso-8859-1", status: 415 },
    ];
    for (const input of cases) {
      const response = await fetch(`${base}/api/tasks`, {
        method: "POST",
        headers: { "Content-Type": input.type },
        body: input.body,
      });
      expect(response.status).toBe(input.status);
      const body = await response.json();
      expect(body.success).toBe(false);
      expect(body.data).toBeNull();
      expect(body.error).not.toHaveProperty("stack");
    }
  });
});

test("capacity conflict is 409 and does not overwrite an existing task", async () => {
  await withApi(
    { repository: createMemoryRepository({ capacity: 2 }) },
    async (base) => {
      const response = await fetch(`${base}/api/tasks`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title: "Шинэ" }),
      });
      expect(response.status).toBe(409);
      expect((await response.json()).error.code).toBe("DEMO_CAPACITY");
      const all = await fetch(`${base}/api/tasks`).then((result) =>
        result.json(),
      );
      expect(all.data.map((task) => task.id)).toEqual([11, 22]);
    },
  );
});

test("rate limit covers unknown routes and does not trust spoofed proxy headers", async () => {
  await withApi({ requestLimit: 2 }, async (base) => {
    expect((await fetch(`${base}/api/tasks`)).status).toBe(200);
    expect((await fetch(`${base}/missing`)).status).toBe(404);
    const response = await fetch(`${base}/api/tasks`, {
      headers: { "X-Forwarded-For": "203.0.113.1" },
    });
    expect(response.status).toBe(429);
    expect(response.headers.get("retry-after")).not.toBeNull();
    expect((await response.json()).error.code).toBe("RATE_LIMITED");
  });
});

test("unknown route and unexpected asynchronous failure are safe", async () => {
  let events = [];
  const repository = {
    async findAll() {
      throw new Error("fixture internal diagnostic");
    },
  };
  await withApi(
    {
      repository,
      log: (event) => {
        events = [...events, event];
      },
    },
    async (base) => {
      expect((await fetch(`${base}/missing`)).status).toBe(404);
      const response = await fetch(`${base}/api/tasks?q=PRIVATE_FIXTURE`);
      expect(response.status).toBe(500);
      const body = await response.json();
      expect(body.error).toEqual({
        code: "INTERNAL_ERROR",
        message: "Сервер хүсэлтийг гүйцэтгэж чадсангүй.",
      });
      expect(JSON.stringify(body)).not.toMatch(
        /fixture internal diagnostic|stack|PRIVATE_FIXTURE/,
      );
      expect(response.headers.get("x-request-id")).toBeTruthy();
      expect(events.at(-1).requestId).toBe(
        response.headers.get("x-request-id"),
      );
      expect(JSON.stringify(events)).not.toMatch(
        /PRIVATE_FIXTURE|fixture internal diagnostic/,
      );
    },
  );
});

test("a new application gets fresh memory rather than the previous test data", async () => {
  await withApi({}, async (base) => {
    const response = await fetch(`${base}/api/tasks`).then((result) =>
      result.json(),
    );
    expect(response.data).toHaveLength(2);
  });
});

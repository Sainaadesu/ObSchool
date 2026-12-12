# 06 — Тестлэх, сайжруулах

> Апп ажиллаж байна — одоо найдвартай, чанартай болгоё. Тест нэмэх, алдаа засах, UX сайжруулах. Энэ нь "ажилладаг"-аас "мэргэжлийн" болгоно.

## 🎯 Зорилго

- Чухал хэсгүүдэд тест нэмэх
- Алдаа, ирмэгийн тохиолдол засах
- UX, гүйцэтгэл сайжруулах

---

## 1. Юуг тестлэх вэ? (Module 10-02)

Бүгдийг биш, **чухал** хэсгийг тестлэ:
- ✅ Auth логик (register, login).
- ✅ Task CRUD endpoint-ууд.
- ✅ Ownership (бусдын task-д хүрэхгүй).
- ✅ Validation.

---

## 2. Backend API тест (Module 10-04)

```bash
npm install -D vitest supertest @vitest/coverage-v8
```

`package.json`-д `"test": "vitest run"`, `"test:coverage": "vitest run --coverage"` script нэм. Coverage threshold-оо branches/functions/lines/statements тус бүр **80** гэж CI-д тогтоож, тоог дангаар нь биш auth/validation/ownership эрсдэлийн бодит assertions-тай хамт үнэл.

`.env.test`-д production-оос тусдаа DB, мөн app-ийн auth/CORS contract-тэй ижил origin тохируул. `app.ts` DB-д connect хийхгүй, port listen хийхгүй байх ёстой — эдгээрийг `server.ts` ба test setup тус тус хариуцна.

```dotenv
NODE_ENV=test
MONGODB_URI=mongodb://127.0.0.1:27017/task_manager_test
CLIENT_ORIGIN=http://localhost:5173
JWT_SECRET=<test-only-64-hex-value>
JWT_ISSUER=task-manager-api
JWT_AUDIENCE=task-manager-web
```

`JWT_SECRET` placeholder-ийг commit хийхгүй, test-д зориулж `node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"`-ээр үүсгэсэн 32+ byte secret-ээр солино.

`vitest.config.ts`-д denominator-оо ил тод тогтоо. `include` нь тестэд import хийгдээгүй production source-ийг ч тайланд оруулна; type-only declaration ба port нээдэг bootstrap-ийг л үндэслэлтэй exclude хийнэ:

```typescript
import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    environment: "node",
    coverage: {
      provider: "v8",
      include: ["src/**/*.ts"],
      exclude: ["src/**/*.d.ts", "src/server.ts"],
      thresholds: { branches: 80, functions: 80, lines: 80, statements: 80 },
    },
  },
});
```

Frontend-д мөн `src/**/*.{ts,tsx}` include-тэй тусдаа Vitest config/test suite ажиллуул. E2E нь critical flow-г батална; coverage тоог unit/integration-ийн хэмжилтгүйгээр орлохгүй.

```typescript
// tests/api.test.ts
import {
  afterAll,
  afterEach,
  beforeAll,
  beforeEach,
  describe,
  expect,
  test,
} from "vitest";
import request from "supertest";
import mongoose from "mongoose";
import app from "../src/app.js";
import Task from "../src/models/task.model.js";
import User from "../src/models/user.model.js";

const origin = process.env.CLIENT_ORIGIN;
const password = "correct-horse-battery";
if (!origin) throw new Error("CLIENT_ORIGIN test орчинд шаардлагатай");

type TestAgent = ReturnType<typeof request.agent>;
type TestRequest = ReturnType<TestAgent["post"]>;

function mutation(testRequest: TestRequest) {
  return testRequest
    .set("Origin", origin)
    .set("X-CSRF-Protection", "1");
}

function register(agent: TestAgent, email: string) {
  return mutation(agent.post("/api/auth/register")).send({
    name: "Test User",
    email,
    password,
  });
}

beforeAll(async () => {
  const uri = process.env.MONGODB_URI;
  if (process.env.NODE_ENV !== "test" || !uri || !origin) {
    throw new Error("NODE_ENV=test, test MONGODB_URI, CLIENT_ORIGIN шаардлагатай");
  }

  const databaseName = new URL(uri).pathname.replace(/^\//, "");
  if (!databaseName.endsWith("_test")) {
    throw new Error("Test database-ийн нэр _test төгсгөлтэй байх ёстой");
  }

  await mongoose.connect(uri);
  if (!mongoose.connection.name.endsWith("_test")) {
    await mongoose.disconnect();
    throw new Error("Холбогдсон database test DB биш байна");
  }
  await User.init();
  await clearTestDatabase(); // өмнөх тасарсан run-ийн үлдэгдлийг цэвэрлэнэ
});

async function clearTestDatabase() {
  if (process.env.NODE_ENV !== "test" || !mongoose.connection.name.endsWith("_test")) {
    throw new Error("Аюулгүй cleanup guard амжилтгүй");
  }
  await Promise.all([Task.deleteMany({}), User.deleteMany({})]);
}

afterEach(async () => {
  await clearTestDatabase();
});

afterAll(async () => {
  await mongoose.disconnect();
});

describe("Auth", () => {
  test("register нь safe user + HttpOnly cookie буцаана", async () => {
    const agent = request.agent(app);
    const res = await register(agent, "test@mail.com");

    expect(res.status).toBe(201);
    expect(res.body.user.email).toBe("test@mail.com");
    expect(res.body).not.toHaveProperty("token");
    expect(res.body.user).not.toHaveProperty("password");
    expect(res.headers["set-cookie"]?.join(";")).toMatch(/access_token=.*HttpOnly/);
  });

  test("давхцсан имэйлд 409", async () => {
    const first = await register(request.agent(app), "same@mail.com");
    expect(first.status).toBe(201);
    const duplicate = await register(request.agent(app), "same@mail.com");
    expect(duplicate.status).toBe(409);
  });

  test("login зөв credential-д cookie, буруу credential-д ижил 401 өгнө", async () => {
    const agent = request.agent(app);
    expect((await register(agent, "login@mail.com")).status).toBe(201);

    const wrongPassword = await mutation(agent.post("/api/auth/login"))
      .send({ email: "login@mail.com", password: "this-password-is-wrong" });
    const missingAccount = await mutation(agent.post("/api/auth/login"))
      .send({ email: "missing@mail.com", password: "this-password-is-wrong" });
    expect(wrongPassword.status).toBe(401);
    expect(missingAccount.status).toBe(401);
    expect(wrongPassword.body).toEqual(missingAccount.body);

    const login = await mutation(agent.post("/api/auth/login"))
      .send({ email: "login@mail.com", password });
    expect(login.status).toBe(200);
    expect(login.headers["set-cookie"]?.join(";")).toMatch(/HttpOnly.*SameSite=Lax/);
  });

  test("CSRF marker-гүй mutation 403", async () => {
    const res = await request(app)
      .post("/api/auth/register")
      .set("Origin", origin)
      .send({ name: "Test", email: "csrf@mail.com", password });
    expect(res.status).toBe(403);
  });
});

describe("Tasks", () => {
  let alice: TestAgent;

  beforeEach(async () => {
    alice = request.agent(app);
    const registered = await register(alice, "alice@mail.com");
    expect(registered.status).toBe(201);
  });

  test("токенгүй бол 401", async () => {
    const res = await request(app).get("/api/tasks");
    expect(res.status).toBe(401);
  });

  test("cookie-тэй бол pagination envelope буцаана", async () => {
    const res = await alice.get("/api/tasks");
    expect(res.status).toBe(200);
    expect(res.body).toEqual({
      data: [],
      pagination: { page: 1, total: 0, totalPages: 0 },
    });
  });

  test("validated task үүсгэнэ", async () => {
    const res = await mutation(alice.post("/api/tasks"))
      .send({ title: "Тест даалгавар", priority: "high" });
    expect(res.status).toBe(201);
    expect(res.body.title).toBe("Тест даалгавар");
  });

  test("unknown owner field болон буруу id-г хориглоно", async () => {
    const injectedOwner = await mutation(alice.post("/api/tasks"))
      .send({ title: "Test", owner: new mongoose.Types.ObjectId().toString() });
    expect(injectedOwner.status).toBe(400);

    const badId = await alice.get("/api/tasks/not-an-object-id");
    expect(badId.status).toBe(400);
  });
});
```

> `request.agent(app)` нь browser шиг cookie jar хадгална. Ингэснээр test production contract-ийг тойрч bearer token зохиохгүй. Test DB нэр/URI-г guard хийж байж `deleteMany` ажиллуул — production өгөгдлийг санамсаргүй устгаж болохгүй.

---

## 3. Ownership тест (аюулгүйн чухал тест)

```typescript
test("бусдын task-ийг унших/засах/устгахад ижил 404, owner-ийн task хэвээр", async () => {
  const alice = request.agent(app);
  const bob = request.agent(app);
  expect((await register(alice, "alice@mail.com")).status).toBe(201);
  expect((await register(bob, "bob@mail.com")).status).toBe(201);

  const created = await mutation(alice.post("/api/tasks"))
    .send({ title: "Alice-ийн task" });
  expect(created.status).toBe(201);
  const taskId = created.body.id;
  const missingId = new mongoose.Types.ObjectId().toString();

  expect((await bob.get(`/api/tasks/${taskId}`)).status).toBe(404);
  expect((await bob.get(`/api/tasks/${missingId}`)).status).toBe(404);
  expect((await mutation(bob.patch(`/api/tasks/${taskId}`))
    .send({ title: "Hijacked" })).status).toBe(404);
  expect((await mutation(bob.patch(`/api/tasks/${missingId}`))
    .send({ title: "Missing" })).status).toBe(404);
  expect((await mutation(bob.delete(`/api/tasks/${taskId}`))).status).toBe(404);
  expect((await mutation(bob.delete(`/api/tasks/${missingId}`))).status).toBe(404);

  const stillExists = await alice.get(`/api/tasks/${taskId}`);
  expect(stillExists.status).toBe(200);
  expect(stillExists.body.title).toBe("Alice-ийн task");
});
```

> 🔑 GET/PATCH/DELETE гурвуул owner-scoped гэдгийг тестлэ. Бусдынх ба байхгүй id ижил 404 байх нь resource enumeration-оос хамгаална; role-based route-д л 403 тохиромжтой.

---

## 4. Ирмэгийн тохиолдол (edge cases) шалгах

Бодит хэрэглэгч хийж болзошгүй "хачин" зүйлсийг шалга:

- 🔲 Хоосон форм илгээх → validation барих уу?
- 🔲 Маш урт текст → таслах/зохицуулах уу?
- 🔲 Байхгүй id-аар хандах → 404?
- 🔲 Буруу формат токен → 401?
- 🔲 Сүлжээ тасрах → frontend алдаа зохицуулах уу?
- 🔲 Хурдан давхар дарах → давхар үүсгэхгүй (disabled товч)?

> Эдгээр нь production-д бодит хэрэглэгч хийдэг зүйлс. Урьдчилан шалгавал "хачин" алдаанаас сэргийлнэ.

---

## 5. Алдаа боловсруулалт сайжруулах

### Backend (Module 04-07, 05-08)
- ✅ Express 5 native async rejection → төв error middleware; тусгай local recovery хэрэгтэй үед л try/catch.
- ✅ Zod body/params/query алдаа → 400; owner-scoped valid-but-missing id → 404.
- ✅ Client-д ойлгомжтой боловч internal detail/stack задруулахгүй мессеж.
- ✅ Production-д stack нуух (Module 10-06).

### Frontend (Module 08-08)
- ✅ Бүх API дуудлага алдаа зохицуулна.
- ✅ Хэрэглэгчид ойлгомжтой мессеж.
- ✅ Loading төлөв.

---

## 6. UX сайжруулалт

- **Loading индикатор** — өгөгдөл татаж байх үед.
- **Хоосон төлөв** — "Даалгавар алга, эхнийхээ нэмээрэй" (зүгээр хоосон биш).
- **Баталгаажуулалт** — устгахын өмнө "Итгэлтэй байна уу?".
- **Амжилтын хариу** — "Хадгаллаа" мэдэгдэл.
- **Алдааны харагдац** — улаан, тодорхой.
- **Responsive** — гар утсанд харагдах (хэрэв чухал бол).

> 💡 Жижиг UX сайжруулалт нь апп-ийг "мэргэжлийн" болгож харагдуулна. Гэхдээ scope-оо хяна (Module 11-01) — гол функц ажиллаж байж UX-д цаг зарцуул.

---

## 7. Код цэвэрлэх (refactor)

Ажиллаж байгаа кодыг цэгцэл (Module 00-05 "эхлээд ажиллуул, дараа цэвэрлэ"):
- 🧹 Давтагдсан кодыг функц/компонент болгох.
- 🧹 Тодорхой нэр (хувьсагч, функц).
- 🧹 Хэрэглэгдээгүй код устгах.
- 🧹 console.log-уудыг цэвэрлэх (production-д).
- 🧹 Тогтвортой бүтэц (Module 04-08).

---

## 8. Эцсийн чанарын шалгалт

- ✅ Бүх гол урсгал ажиллана (Module 11-05-ийн end-to-end).
- ✅ Чухал хэсгүүд тестлэгдсэн.
- ✅ Ирмэгийн тохиолдол зохицуулсан.
- ✅ Алдаа зохистой (frontend + backend).
- ✅ UX цэвэрхэн (loading, хоосон, алдаа).
- ✅ Код цэгцтэй.
- ✅ Secret-ууд .env-д (Module 07-07).
- ✅ Unit/integration/E2E test pass; coverage зорилт хангаж байна (`npm run test:coverage`, 80%+).

---

## 📝 Дүгнэлт

- **Чухал** хэсгийг тестлэ: auth, CRUD, **ownership** (аюулгүй), validation.
- Backend: supertest-ээр API тест (Module 10-04), тусдаа тест DB.
- **Ирмэгийн тохиолдол** шалга (хоосон, урт, байхгүй id, давхар дарах).
- Алдаа боловсруулалт сайжруул (frontend + backend, тодорхой мессеж).
- **UX:** loading, хоосон төлөв, баталгаажуулалт, амжилт/алдаа.
- Код цэвэрлэ (refactor, console.log устгах).
- Эцсийн чанарын шалгалт.

---

## ✅ Даалгавар

1. Backend-д auth + task CRUD тест бич (supertest).
2. **Ownership тест** бич (бусдын task ба байхгүй task-д ижил 404).
3. Ирмэгийн тохиолдлуудыг шалж зохицуул (хоосон форм, байхгүй id).
4. Алдаа боловсруулалтыг frontend + backend-д сайжруул.
5. UX нэм: loading, хоосон төлөв, устгах баталгаажуулалт.
6. Код цэвэрлэ (refactor, console.log).
7. Эцсийн чанарын шалгалтаар бүгдийг шалга.

---

➡️ Дараагийн хичээл: [`07-deploy-document.md`](./07-deploy-document.md)

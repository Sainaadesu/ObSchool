# 04 — API тестлэх (supertest)

> Backend-ийн гол хэсэг бол API. Module 04-ийн endpoint-уудыг автоматаар тестлэж, найдвартай болгоё. Энэ бол integration тест (Module 10-02).

## 🎯 Зорилго

- API endpoint-ийг автоматаар тестлэх
- supertest ашиглах
- CRUD endpoint-уудыг тестлэх

---

## 1. API тест яагаад чухал вэ?

API бол backend-ийн нүүр. Endpoint бүр зөв ажиллах ёстой:
- Зөв status code буцаах уу? (200, 201, 404...)
- Зөв өгөгдөл буцаах уу?
- Validation ажиллаж байна уу?
- Алдааг зөв зохицуулж байна уу?

Эдгээрийг гараар (Postman) шалгаж болно, гэхдээ **автомат тест** нь өөрчлөлт болгонд бүгдийг шалгана.

---

## 2. supertest — HTTP тест

**supertest** нь Express апп руу хуурамч HTTP хүсэлт илгээж, хариуг шалгадаг сан:

```bash
npm install -D supertest vitest
```

> supertest нь бодит сервер асаах шаардлагагүй — Express `app`-ийг шууд тестлэнэ. Хурдан.

---

## 3. App-ийг тестлэх боломжтой болгох

Module 04-08-ийн бүтцийг сана: `app.js` (тохиргоо) ба `server.js` (асаах)-ийг **салгасан** нь энд тус болно:

```javascript
// app.js — app-ийг export хийнэ (асаахгүй)
import express from "express";
const app = express();
app.use(express.json());
// ... route-ууд ...
export default app;
```

Ингэснээр тест `app`-ийг авч, сервер асаалгүйгээр тестлэнэ.

---

## 4. Эхний API тест

```javascript
import { describe, test, expect } from "vitest";
import request from "supertest";
import app from "../app.js";

describe("GET /api/notes", () => {
  test("200 status ба массив буцаана", async () => {
    const res = await request(app).get("/api/notes");

    expect(res.status).toBe(200);
    expect(Array.isArray(res.body)).toBe(true);
  });
});
```

- `request(app)` — app руу хүсэлт илгээх.
- `.get("/api/notes")` — GET хүсэлт.
- `res.status`, `res.body` — хариуны status, өгөгдөл.

---

## 5. CRUD endpoint тестлэх

### POST — үүсгэх

```javascript
describe("POST /api/notes", () => {
  test("201 ба үүссэн note буцаана", async () => {
    const res = await request(app)
      .post("/api/notes")
      .send({ title: "Тест", content: "Агуулга" });  // body

    expect(res.status).toBe(201);
    expect(res.body.title).toBe("Тест");
    expect(res.body).toHaveProperty("id");  // id үүссэн эсэх
  });

  test("дутуу өгөгдөлд 400 буцаана", async () => {
    const res = await request(app)
      .post("/api/notes")
      .send({ title: "" });  // content дутуу

    expect(res.status).toBe(400);
  });
});
```

### GET one, 404

```javascript
describe("GET /api/notes/:id", () => {
  test("байхгүй note-д 404", async () => {
    const res = await request(app).get("/api/notes/99999");
    expect(res.status).toBe(404);
  });
});
```

### DELETE

```javascript
describe("DELETE /api/notes/:id", () => {
  test("амжилттай устгаж 204", async () => {
    // эхлээд үүсгэх
    const created = await request(app)
      .post("/api/notes")
      .send({ title: "Устгах", content: "..." });

    // дараа нь устгах
    const res = await request(app).delete(`/api/notes/${created.body.id}`);
    expect(res.status).toBe(204);
  });
});
```

> 🔑 Эдгээр тест нь Module 04-05-ийн CRUD API-ийн **бүх төлвийг** (амжилт, 404, 400, 204) автоматаар шалгана. Код өөрчлөхөд эвдэрсэн эсэхийг шууд мэдэгдэнэ.

---

## 6. Auth-тай endpoint тестлэх

Module 07-ийн canonical browser flow нь `HttpOnly`, `SameSite=Lax`, харин **production-д** `Secure` session cookie ашиглана. `request.agent(app)` нь login response-ийн cookie-г хадгалж дараагийн хүсэлтэд автоматаар явуулна.

Доорх suite-ээс өмнө Section 7-ийн fail-closed test database setup ажилласан байна. Login fixture-г “аль хэдийн DB-д байгаа” гэж таахгүй: public register contract-аар test user-ээ зориуд seed хийгээд, register response-ийн cookie-г хадгалахгүй тусдаа request хэрэглэнэ.

```javascript
import { afterAll, beforeAll, describe, expect, test } from "vitest";
import request from "supertest";
import app from "../app.js";
import { User } from "../models/user.js";

describe("Protected routes", () => {
  const agent = request.agent(app);
  const testOrigin = "http://localhost:5173";
  const credentials = Object.freeze({
    email: "api-integration-user@example.test",
    password: "correct-horse-battery-staple-2026",
  });

  beforeAll(async () => {
    await User.deleteOne({ email: credentials.email });

    const registration = await request(app)
      .post("/api/auth/register")
      .set("Origin", testOrigin)
      .set("X-CSRF-Protection", "1")
      .send(credentials);

    expect(registration.status).toBe(201);

    const login = await agent
      .post("/api/auth/login")
      .set("Origin", testOrigin)
      .set("X-CSRF-Protection", "1")
      .send(credentials);

    expect(login.status).toBe(200);
    const cookie = login.headers["set-cookie"].join(";");
    expect(cookie).toContain("HttpOnly");
    expect(cookie).toContain("SameSite=Lax");
    expect(cookie).not.toContain("Secure"); // NODE_ENV=test; production-д Secure байна
  });

  afterAll(async () => {
    await User.deleteOne({ email: credentials.email });
  });

  test("session cookie-гүй бол 401", async () => {
    const res = await request(app)
      .post("/api/posts")
      .set("Origin", testOrigin)
      .set("X-CSRF-Protection", "1")
      .send({ title: "..." });
    expect(res.status).toBe(401);
  });

  test("CSRF marker-гүй mutation-ийг хориглоно", async () => {
    const res = await agent
      .post("/api/posts")
      .set("Origin", testOrigin)
      .send({ title: "Тест" });
    expect(res.status).toBe(403);
  });

  test("зөвшөөрөөгүй Origin-той mutation-ийг хориглоно", async () => {
    const res = await agent
      .post("/api/posts")
      .set("Origin", "https://attacker.example")
      .set("X-CSRF-Protection", "1")
      .send({ title: "Тест" });
    expect(res.status).toBe(403);
  });

  test("session + зөв Origin + CSRF marker-тэй бол амжилттай", async () => {
    const res = await agent
      .post("/api/posts")
      .set("Origin", testOrigin)
      .set("X-CSRF-Protection", "1")
      .send({ title: "Тест" });
    expect(res.status).toBe(201);
  });
});
```

Same-origin course contract нь cookie-г JavaScript-ээр уншихгүй, state-changing request-д exact allowed `Origin` болон тогтмол `X-CSRF-Protection: 1` marker-ийг server талд шалгана. Cross-site cookie шаардвал [`07-deployment.md`](./07-deployment.md)-ийн `SameSite=None; Secure` + synchronizer/signed double-submit CSRF token flow руу **бүхлээр нь** шилжинэ. API-only client-д Bearer token хэрэгтэй бол түүнийг browser cookie flow-тэй хольж нэг canonical жишээ мэт бүү заа.

---

## 7. Тест DB ашиглах

> ⚠️ Тест нь **бодит (production) DB-г бохирдуулж болохгүй**. Тусдаа **тест DB** ашигла.

```javascript
import { beforeAll, afterAll, afterEach } from "vitest";
import mongoose from "mongoose";

const allowedTestDatabaseNames = Object.freeze(["task_app_test"]);

function requireSafeTestDatabaseUri() {
  if (process.env.NODE_ENV !== "test") {
    throw new Error("DB cleanup зөвхөн NODE_ENV=test үед ажиллана");
  }

  const uri = process.env.TEST_MONGODB_URI;
  if (!uri) throw new Error("TEST_MONGODB_URI тохируулаагүй байна");

  const databaseName = decodeURIComponent(new URL(uri).pathname.slice(1));
  if (!allowedTestDatabaseNames.includes(databaseName)) {
    throw new Error("Test DB explicit allowlist-д орохгүй байна");
  }

  return uri;
}

function requireSafeConnectedTestDatabase() {
  if (process.env.NODE_ENV !== "test") {
    throw new Error("DB cleanup зөвхөн NODE_ENV=test үед ажиллана");
  }
  if (!allowedTestDatabaseNames.includes(mongoose.connection.name)) {
    throw new Error("Холбогдсон DB _test allowlist-д орохгүй байна");
  }
}

beforeAll(async () => {
  await mongoose.connect(requireSafeTestDatabaseUri());
});

afterEach(async () => {
  requireSafeConnectedTestDatabase();
  await Note.deleteMany({});
});

afterAll(async () => {
  await mongoose.connection.close();
});
```

> URI environment variable-д байна гэдэг нь аюулгүй гэсэн үг биш. `NODE_ENV`, URI, DB name-ийг fail-closed шалгасны дараа л cleanup хий. Эсвэл `mongodb-memory-server` ашиглавал production DB рүү хүрэх эрсдэлийг улам багасгана.

---

## 8. Coverage — хамрах хэмжээ

Vitest-ийн V8 coverage provider-ийг суулга:

```bash
npm install -D @vitest/coverage-v8
```

`package.json`-ийн тогтвортой CI command:

```json
{
  "scripts": {
    "test": "vitest",
    "test:coverage": "vitest run --coverage"
  }
}
```

`vitest.config.js`-д capstone-ийн minimum gate нэм:

```javascript
import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    coverage: {
      provider: "v8",
      // Import хийгдээгүй source файл ч 0% гэж тооцогдоно.
      include: ["src/**/*.{js,jsx,ts,tsx}"],
      exclude: [
        "src/**/*.d.ts",
        "src/**/*.{test,spec}.{js,jsx,ts,tsx}",
        "src/test/**",
        "src/**/__generated__/**",
      ],
      reporter: ["text", "html", "json-summary"],
      thresholds: {
        lines: 80,
        functions: 80,
        branches: 80,
        statements: 80,
      },
    },
  },
});
```

Module 10-03 дээр `environment`/`setupFiles` байгаа бол тэдгээрийг устгахгүй; дээрх `coverage` object-ийг ижил `test` object дотор merge хийнэ.

```bash
npm run test:coverage
```

`include` байхгүй бол зөвхөн test үеэр import хийгдсэн source-ийг хэмжиж, огт тестлэгдээгүй файл report-оос алга болох эрсдэлтэй. Generated code, type declaration, test helper-ээ explicit хассан; бизнес кодоо coverage өсгөхийн тулд exclude бүү хий.

> Coverage 80% хүрсэн ч буруу assertion бүхий тест pass болж болно. Тиймээс auth, authorization, input validation, ownership болон error path-аа нэрлэсэн behavior test-ээр заавал шалга. Threshold нь доод gate болохоос эцсийн зорилго биш.

---

## 📝 Дүгнэлт

- **API тест** = endpoint-ийн status, хариу, validation, алдааг автомат шалгах (integration).
- **supertest** — Express app руу хуурамч HTTP (сервер асаахгүй). `request(app).get/post`.
- `app.js`/`server.js` салгасан нь тестлэхэд тус болно (Module 04-08).
- `res.status`, `res.body`, `.send(body)`, `.set("Authorization", ...)`.
- CRUD-ийн бүх төлвийг тестлэ (200/201/404/400/204).
- Browser auth: `request.agent` cookie-г хадгална; mutation-д exact Origin + `X-CSRF-Protection: 1` хамгаалалтыг шалгана.
- **Тусдаа тест DB** ашигла, тест бүрийн дараа цэвэрлэ.
- CI-д line/function/branch/statement тус бүр 80%-ийн minimum threshold ажиллуул.

---

## ✅ Дасгал

1. supertest суулгаж, `GET /api/notes`-ийн 200 + массив тестлэ.
2. `POST /api/notes`-ийн амжилт (201) ба validation (400)-ийг тестлэ.
3. Байхгүй id-д 404 буцаахыг тестлэ.
4. DELETE-ийн бүх урсгалыг (үүсгэх → устгах → 204) тестлэ.
5. Auth user-ээ test DB-д seed хийгээд session-гүй 401, marker-гүй/буруу Origin-той 403, зөв cookie + Origin + `X-CSRF-Protection: 1`-тэй амжилтыг тестлэ.
6. `_test` allowlist болон `NODE_ENV=test` fail-closed guard бүхий test DB тохируулж, дараа нь `afterEach` cleanup нэм.
7. `test:coverage` script болон 80%-ийн дөрвөн threshold нэмээд нэг branch-ийг санаатай тестгүй үлдээж CI яагаад fail болохыг ажигла.

---

➡️ Дараагийн хичээл: [`05-git-workflow.md`](./05-git-workflow.md)

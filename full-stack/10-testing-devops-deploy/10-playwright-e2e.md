# 10 — Playwright-аар browser E2E тест бичих

> Unit тест нэг дүрмийг, integration тест API + test DB-г шалгана. E2E тест **production-д ажиллуулахтай ижил build artifact** дээр бодит browser ашиглан critical user journey-г эхнээс нь дуустал шалгана.

## 🎯 Зорилго

- Playwright суулгаж, production-тэй төстэй preview/backend дээр ажиллуулах
- Auth state-г нэг удаа бэлтгээд cookie-г repository/artifact-д задруулахгүй ашиглах
- API integration DB-ээс тусдаа, run бүрийн `_e2e` database үүсгэх
- Login → CRUD болон validation/authorization negative flow шалгах
- Failure report, screenshot, video, trace-аар оношлох

---

## 1. E2E юуг шалгах вэ?

- Хэрэглэгч нэвтэрч өөрийн task-ийг үүсгэнэ.
- Буруу input-д ойлгомжтой validation алдаа харна.
- Нэг хэрэглэгч нөгөөгийн task-д хандаж чадахгүй.
- Logout хийсний дараа хамгаалагдсан route руу буцаж орохгүй.

Тооцоолол, validation-ийн олон хувилбарыг unit; API status, database, authorization-ийг integration; зөвхөн давхаргууд нийлсэн critical journey-г E2E-ээр шалга. Browser test олон байх тусам заавал чанартай болдоггүй.

---

## 2. Суулгах, script, ignore

```bash
npm install -D @playwright/test
npx playwright install chromium
```

```json
{
  "scripts": {
    "build:e2e": "npm run build:api && npm run build:web:e2e",
    "test:e2e:reset": "node scripts/reset-e2e-db.mjs",
    "test:e2e": "npm run build:e2e && npm run test:e2e:reset && playwright test",
    "test:e2e:ui": "playwright test --ui",
    "test:e2e:report": "playwright show-report"
  }
}
```

`build:api`, `build:web:e2e`, `start:e2e:api`, `preview:e2e:web` script-ээ monorepo-ийн бодит хавтастай тааруул. Гол contract:

- backend strict TypeScript-ээр compile хийсэн `dist`-ээс эхэлнэ;
- frontend `dist`-ийг preview/static server-ээр serve хийнэ;
- preview server `/api`-г backend руу proxy хийж production-ийн same-origin topology-г дуурайлгана;
- Playwright dev server/hot reload дээр ажиллахгүй.

Vite environment variable build үед bundle-д ордог. Тиймээс `vite preview` эхлэх үед биш, `build:web` хийх үед public E2E mode-оо сонго:

```dotenv
# frontend/.env.e2e — public config л агуулна; vite build --mode e2e уншина
VITE_API_URL=/api
```

```json
{
  "scripts": {
    "build:web:e2e": "vite build --mode e2e",
    "preview:e2e:web": "vite preview --host 127.0.0.1 --port 4173"
  }
}
```

Vite preview дээр `/api`-г compiled backend руу дамжуулах contract-оо explicit тохируул:

```typescript
// frontend/vite.config.ts
import { defineConfig } from "vite";

export default defineConfig({
  preview: {
    proxy: {
      "/api": {
        target: "http://127.0.0.1:3000",
        changeOrigin: false,
      },
    },
  },
});
```

Энэ proxy нь зөвхөн локал E2E preview-д. Production-д [`07-deployment.md`](./07-deployment.md)-ийн edge/reverse-proxy routing-ийг provider дээрээ тусад нь тохируул.

Auth storage state нь session cookie агуулдаг тул commit хийж, CI artifact-д upload хийж болохгүй:

```gitignore
.env*
!.env.example
/playwright/.auth/
/test-results/
/playwright-report/
!/frontend/.env.e2e
```

`frontend/.env.e2e`-д public `/api` URL л байгаа үед дээрх exception-оор commit хийж болно; secret нэмбэл exception-ийг устга. `E2E_MONGODB_URI`, password, auth state энд орохгүй.

Report/artifact хадгалах бол `test-results/`, `playwright-report/`-ийг CI дээр үүсгэж upload хийнэ; `playwright/.auth/`-ийг **хэзээ ч** upload хийхгүй.

---

## 3. Run бүрийн E2E database

API integration test:

```text
TEST_MONGODB_URI=.../task_app_test
```

Playwright E2E:

```text
E2E_RUN_ID=local-42136
E2E_MONGODB_URI=.../task_app_local-42136_e2e
```

Энэ хоёр variable, database-ийг сольж ашиглахгүй. CI-д `E2E_RUN_ID`-г `${{ github.run_id }}-${{ github.run_attempt }}`-аас үүсгэж, түүнд яг тохирсон шинэ `_e2e` database хэрэглэнэ. Ингэснээр хоёр PR зэрэг ажиллахад нэгнийхээ seed/reset-ийг устгахгүй.

Reset/startup хоёр хоёулаа guard-аа **дахин** шалгана:

```javascript
// scripts/e2e-database-guard.mjs
function safeRunSegment(value) {
  const segment = value
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9-]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60)
    .replace(/-+$/g, "");
  if (!/[a-z0-9]/.test(segment)) {
    throw new Error("E2E_RUN_ID аюулгүй database segment үүсгэж чадсангүй");
  }
  return segment;
}

export function requireE2eDatabaseUri(environment = process.env) {
  if (environment.NODE_ENV !== "test") {
    throw new Error("E2E database зөвхөн NODE_ENV=test үед нээгдэнэ");
  }

  const runId = environment.E2E_RUN_ID;
  const uri = environment.E2E_MONGODB_URI;
  if (!runId || !uri) {
    throw new Error("E2E_RUN_ID болон E2E_MONGODB_URI шаардлагатай");
  }

  const parsedUri = new URL(uri);
  if (!["mongodb:", "mongodb+srv:"].includes(parsedUri.protocol)) {
    throw new Error("E2E_MONGODB_URI MongoDB protocol биш байна");
  }

  const databaseName = decodeURIComponent(parsedUri.pathname.slice(1));
  const expectedName = `task_app_${safeRunSegment(runId)}_e2e`;
  if (databaseName !== expectedName) {
    throw new Error(`E2E DB нэр яг ${expectedName} байх ёстой`);
  }

  return uri;
}

export function assertConnectedE2eDatabase(connection, environment = process.env) {
  const guardedUri = requireE2eDatabaseUri(environment);
  const expectedName = decodeURIComponent(new URL(guardedUri).pathname.slice(1));
  if (connection.name !== expectedName) {
    throw new Error("Холбогдсон database guarded E2E database биш байна");
  }
}
```

`reset-e2e-db.mjs` эхлээд `requireE2eDatabaseUri`, connect хийсний дараа `assertConnectedE2eDatabase` дуудаад зөвхөн тэр database-ийг цэвэрлэнэ. `NODE_ENV`, URI, connected DB name гурвыг батлахаас өмнө `dropDatabase`/`deleteMany` бүү дууд.

Локал run бүрд шинэ ID сонго. PowerShell жишээ:

```powershell
$env:NODE_ENV = "test"
$env:E2E_RUN_ID = "local-$PID"
$env:E2E_MONGODB_URI = "mongodb://127.0.0.1:27017/task_app_local-$PID`_e2e"
$env:E2E_USER_EMAIL = "e2e-user-a@example.test"
$env:E2E_USER_PASSWORD = "replace-with-a-long-local-test-only-password"
$env:E2E_OTHER_USER_TASK_ID = "65a000000000000000000002"
npm run test:e2e
```

---

## 4. Deterministic seed contract

Reset script тогтмол synthetic user, ownership test-ийн task ID үүсгэнэ. Test password-ийг `E2E_USER_PASSWORD`-оос авч model/service-ийн production hash path-аар хадгал; plaintext password DB-д шууд бүү бич.

```javascript
// scripts/e2e-seed-contract.mjs
export const e2eSeed = Object.freeze({
  userEmail: "e2e-user-a@example.test",
  otherUserEmail: "e2e-user-b@example.test",
  otherUserTaskId: "65a000000000000000000002",
});
```

```dotenv
# tests/e2e/.env.example — local wrapper-аар process env болгоно
E2E_USER_EMAIL=e2e-user-a@example.test
E2E_USER_PASSWORD=replace-with-a-long-local-test-only-password
E2E_OTHER_USER_TASK_ID=65a000000000000000000002
```

Reset script төгсгөлд `otherUserTaskId`-гаа output болгон хэвлэж, CI/local wrapper `E2E_OTHER_USER_TASK_ID` болгоно. Test startup дээр user email болон task ID seed contract-тэй яг тэнцүүг шалгана. ID-г гараар өөр газар давхар зохиож drift үүсгэхгүй.

```typescript
function requiredSeedEnv(
  name: "E2E_USER_EMAIL" | "E2E_USER_PASSWORD" | "E2E_OTHER_USER_TASK_ID",
) {
  const value = process.env[name];
  if (!value) throw new Error(`${name} тохируулаагүй байна`);
  return value;
}

if (requiredSeedEnv("E2E_USER_EMAIL") !== "e2e-user-a@example.test") {
  throw new Error("E2E_USER_EMAIL seed contract-тэй зөрлөө");
}

if (requiredSeedEnv("E2E_OTHER_USER_TASK_ID") !== "65a000000000000000000002") {
  throw new Error("E2E_OTHER_USER_TASK_ID seed contract-тэй зөрлөө");
}
```

Environment утга таарсан нь DB seed бодитоор зөв үүссэнийг дангаараа батлахгүй. Reset script cleanup + insert-ээ дуусгасны дараа, GitHub output бичихээсээ **өмнө** fixture-ээ DB-ээс дахин уншиж assert хийнэ:

```javascript
async function assertSeededFixtures(password) {
  const [primaryUser, otherUser, otherTask, seededUserCount] = await Promise.all([
    User.findOne({ email: e2eSeed.userEmail }).select("+password"),
    User.findOne({ email: e2eSeed.otherUserEmail }),
    Task.findById(e2eSeed.otherUserTaskId).lean(),
    User.countDocuments({
      email: { $in: [e2eSeed.userEmail, e2eSeed.otherUserEmail] },
    }),
  ]);

  if (!primaryUser || !otherUser || !otherTask || seededUserCount !== 2) {
    throw new Error("E2E seed fixture бүрэн үүссэнгүй");
  }
  if (String(otherTask.ownerId) !== String(otherUser._id)) {
    throw new Error("Wrong-owner fixture буруу owner-той байна");
  }
  // comparePassword-ийг өөрийн model/service-ийн production compare method-т тааруул.
  if (!(await primaryUser.comparePassword(password))) {
    throw new Error("Seed user production password hash path-аар үүссэнгүй");
  }
}

const seedPassword = process.env.E2E_USER_PASSWORD;
if (!seedPassword) throw new Error("E2E_USER_PASSWORD тохируулаагүй байна");
await assertSeededFixtures(seedPassword);
```

Assertion нь password/hash-ийг log эсвэл GitHub output-д бичихгүй. Seed insert, ownership холбоос, production password-hash path гурав зөрвөл browser асахаас өмнө fail болно.

Parallel worker хэрэгтэй бол worker бүрийн run/worker ID, database, user, entity-г тусгаарласны дараа `workers`-ийг өсгө. Shared static seed-тэй beginner baseline `workers: 1` байна.

---

## 5. Production-like Playwright config

`playwright.config.ts`:

```typescript
import { defineConfig, devices } from "@playwright/test";

const authFile = "playwright/.auth/user.json";
const frontendUrl = "http://127.0.0.1:4173";

function requiredEnvironment(name: "E2E_MONGODB_URI" | "E2E_RUN_ID") {
  const value = process.env[name];
  if (!value) throw new Error(`${name} тохируулаагүй байна`);
  return value;
}

const e2eMongoUri = requiredEnvironment("E2E_MONGODB_URI");
requiredEnvironment("E2E_RUN_ID");

export default defineConfig({
  testDir: "./tests/e2e",
  fullyParallel: false,
  forbidOnly: Boolean(process.env.CI),
  retries: process.env.CI ? 2 : 0,
  workers: 1,
  reporter: [
    ["list"],
    ["html", { open: "never", outputFolder: "playwright-report" }],
  ],
  use: {
    baseURL: frontendUrl,
    trace: "on-first-retry",
    screenshot: "only-on-failure",
    video: "retain-on-failure",
  },
  projects: [
    {
      name: "setup",
      testMatch: /.*\.setup\.ts/,
    },
    {
      name: "chromium",
      testIgnore: [/.*\.setup\.ts/, /.*\.unauth\.spec\.ts/],
      use: {
        ...devices["Desktop Chrome"],
        storageState: authFile,
      },
      dependencies: ["setup"],
    },
    {
      name: "unauthenticated",
      testMatch: /.*\.unauth\.spec\.ts/,
      use: {
        ...devices["Desktop Chrome"],
        storageState: { cookies: [], origins: [] },
      },
    },
  ],
  webServer: [
    {
      command: "npm run start:e2e:api",
      url: "http://127.0.0.1:3000/health/ready",
      reuseExistingServer: false,
      timeout: 120_000,
      env: {
        ...process.env,
        NODE_ENV: "test",
        MONGODB_URI: e2eMongoUri,
        CLIENT_ORIGIN: frontendUrl,
      },
    },
    {
      command: "npm run preview:e2e:web",
      url: frontendUrl,
      reuseExistingServer: false,
      timeout: 120_000,
    },
  ],
});
```

`reuseExistingServer: false` нь Playwright санамсаргүй хуучин dev server рүү холбогдохоос хамгаална. Port завгүй бол тухайн process-ийг зориуд зогсоо эсвэл run-specific port сонго; үл мэдэгдэх server-ийг дахин бүү ашигла. Backend start script нь `MONGODB_URI` mapping хийхийн өмнө Section 3-ын `E2E_MONGODB_URI` guard-ийг өөрөө бас шалгана.

> `waitForTimeout(5000)` шиг таамагласан хугацаа бүү ашигла. Locator auto-wait, URL, response эсвэл хэрэглэгчид харагдах төлөвийг хүлээ.

---

## 6. Auth setup: нэг login, commit хийдэггүй storage state

`tests/e2e/auth.setup.ts`:

```typescript
import { expect, test as setup } from "@playwright/test";

const authFile = "playwright/.auth/user.json";

function requiredEnv(name: "E2E_USER_EMAIL" | "E2E_USER_PASSWORD") {
  const value = process.env[name];
  if (!value) throw new Error(`${name} тохируулаагүй байна`);
  return value;
}

setup("seed user session бэлтгэх", async ({ page }) => {
  await page.goto("/login");
  await page.getByLabel("И-мэйл").fill(requiredEnv("E2E_USER_EMAIL"));
  await page.getByLabel("Нууц үг").fill(requiredEnv("E2E_USER_PASSWORD"));
  await page.getByRole("button", { name: "Нэвтрэх" }).click();

  await expect(page).toHaveURL(/\/tasks$/);
  await expect(page.getByRole("heading", { name: "Миний task-ууд" })).toBeVisible();
  await page.context().storageState({ path: authFile });
});
```

Authenticated project-ийн test бүр шинэ context нээх боловч ижил seeded session state-ээс эхэлнэ. Test бүр login endpoint дуудахгүй тул rate limiter-тэй мөргөлдөхгүй. Login/logout урсгалыг `*.unauth.spec.ts` project-д тусад нь нэг удаа шалга.

Storage state нь password агуулах албагүй ч хүчинтэй session cookie агуулна. Түүнийг source control, cache, screenshot/report artifact руу бүү оруул; CI job дуусахад устдаг ephemeral workspace эсвэл локал ignore path-д л хадгал.

---

## 7. Critical flow: task үүсгэх

`tests/e2e/task-flow.spec.ts`:

```typescript
import { randomUUID } from "node:crypto";
import { expect, test } from "@playwright/test";

test("critical: хэрэглэгч өөрийн task-ийг үүсгэнэ", async ({ page }) => {
  await page.goto("/tasks"); // auth state config-оос автоматаар орно

  const taskTitle = `E2E тайлан ${randomUUID()}`;
  await page.getByRole("button", { name: "Шинэ task" }).click();
  await page.getByLabel("Гарчиг").fill(taskTitle);

  const createResponse = page.waitForResponse(
    (response) => response.url().includes("/api/tasks")
      && response.request().method() === "POST",
  );

  await page.getByRole("button", { name: "Үүсгэх" }).click();
  expect((await createResponse).status()).toBe(201);
  await expect(
    page.getByRole("listitem").filter({ hasText: taskTitle }),
  ).toBeVisible();
});
```

`getByRole`/`getByLabel` нь accessibility contract-ыг давхар шалгана. Semantic selector хүрэлцэхгүй үед л `data-testid` хэрэглэ.

---

## 8. Negative flow

```typescript
test("хоосон гарчгийг frontend хориглоно", async ({ page }) => {
  await page.goto("/tasks/new");
  await page.getByRole("button", { name: "Үүсгэх" }).click();
  await expect(page.getByRole("alert")).toContainText("Гарчиг шаардлагатай");
});

test("өөр хэрэглэгчийн task-ийг харахгүй", async ({ page }) => {
  const otherTaskId = process.env.E2E_OTHER_USER_TASK_ID;
  if (!otherTaskId) throw new Error("E2E_OTHER_USER_TASK_ID тохируулаагүй");

  await page.goto(`/tasks/${otherTaskId}`);
  await expect(page.getByRole("alert")).toContainText(/эрхгүй|олдсонгүй/i);
  await expect(page.getByRole("button", { name: "Устгах" })).not.toBeVisible();
});
```

`tests/e2e/protected-route.unauth.spec.ts` нь хоосон storage state-тай project дээр:

```typescript
import { expect, test } from "@playwright/test";

test("session-гүй хэрэглэгч protected route-оос login руу орно", async ({ page }) => {
  await page.goto("/tasks");
  await expect(page).toHaveURL(/\/login$/);
});
```

Frontend validation дангаараа хангалтгүй. Ижил буруу body-г API integration test-ээр `400`, өөр owner-ийн ID-г `403/404` болохыг давхар батал. UI товч нуух нь authorization enforcement биш.

---

## 9. Flake шалгах ба auth rate limit

- Test бүр unique entity үүсгэж, бусдын үлдээсэн өгөгдөлд найдахгүй.
- CSS class/DOM depth бус role, label, visible text ашигла.
- Arbitrary sleep бус observable condition хүлээ.
- Third-party email/payment-ийг sandbox/fake-р орлуул.
- Retry дээр pass болсон тестийг flaky гэж бүртгэж root cause-ийг зас.

`--repeat-each=10` үед auth setup-аа арван удаа ажиллуулж rate limiter цохихгүй. Эхлээд storage state-г нэг удаа бэлтгээд, дараа нь dependency-г дахин ажиллуулахгүйгээр зөвхөн target test-ээ давт:

```bash
npx playwright test --project=setup
npx playwright test tests/e2e/task-flow.spec.ts --project=chromium --no-deps --repeat-each=10
```

Энэ хоёр командын хооронд DB reset эсвэл auth state cleanup хийхгүй. Session server restart давж чаддаггүй in-memory store ашигладаг бол нэг process доторх dedicated test fixture эсвэл test-only rate-limit store reset contract хэрэглэ; security limiter-ийг бүхлээр нь унтрааж болохгүй.

---

## 10. Failure artifact-аар debug хийх

```bash
npm run test:e2e
npm run test:e2e:report
npx playwright show-trace test-results/path-to-trace.zip
```

HTML report-оос fail алхам, screenshot, video; trace-ээс DOM snapshot, network, console, action timeline хар. Playwright trace/network record нь session header/cookie болон form value-г **автоматаар** агуулж болдог; `.auth` хавтсыг upload хийгээгүй нь дангаараа бүрэн redaction биш. CI-д зөвхөн тухайн job-д санамсаргүй үүссэн secret, synthetic user, local DB хэрэглэ: job дуусахад backend/DB/signing secret устсанаар үлдсэн session дахин ашиглагдахгүй. Artifact-ийн access/retention-ийг хязгаарлаж, `.auth`, `.env`, log dump ороогүйг шалга. Production/staging credential эсвэл бодит PII ашигласан run-ийг автоматаар upload хийхгүй; илэрсэн credential-ийг rotate хийнэ.

---

## 11. Capstone E2E minimum

1. Register/login/logout ба protected route.
2. Гол entity-ийн create → read → update → delete.
3. Form validation-ийн нэг negative case.
4. Auth-гүй болон өөр owner-ийн resource-д server хориг тавьсан урсгал.
5. Run бүрийн тусдаа `_e2e` DB ба guarded reset.
6. Failure artifact CI-д хадгалагддаг боловч auth state хадгалагддаггүй.

## 📝 Дүгнэлт

- E2E нь compiled backend + built frontend preview дээр critical journey-г шалгана.
- `TEST_MONGODB_URI` ба `E2E_MONGODB_URI` тусдаа; CI run бүр unique database-тай.
- Auth setup project нэг login хийж storage state үүсгэнэ; cookie файлыг commit/upload хийхгүй.
- `reuseExistingServer: false` хуучин локал process ашиглахаас хамгаална.
- Happy path-аас гадна validation, unauthenticated, wrong-owner negative flow шалгана.

## ✅ Дадлага

1. Guarded per-run `_e2e` database, deterministic seed/reset script хий.
2. Backend compiled artifact, frontend preview + `/api` proxy бүхий хоёр `webServer` тохируул.
3. Auth setup project/storage state нэмж `.gitignore`-д оруул.
4. Login, CRUD, validation, unauthenticated, wrong-owner flow-уудаа RED → GREEN хий.
5. Нэг test-ийг зориуд fail болгож report/screenshot/video/trace-аас шалтгааныг ол.
6. Setup-аа нэг удаа ажиллуулаад target flow-оо `--repeat-each=10 --no-deps`-ээр шалга.

**Хүлээн авах шалгуур:** run-specific guarded `_e2e` DB; production data ашиглаагүй; compiled/preview servers; arbitrary sleep байхгүй; auth state commit/artifact-д ороогүй; target test 10 удаа дараалан pass.

---

➡️ Дараагийн хичээл: [`11-production-readiness-observability.md`](./11-production-readiness-observability.md)

# 08 — CI/CD, GitHub Actions

> CI нь нэг commit-ийг ижил command, permission, dependency-ээр давтан шалгаж нотолгоо үлдээнэ. Ногоон workflow нь зөв test, review, monitoring, rollback-ийг орлохгүй.

## 🎯 Зорилго

- Continuous Integration, Delivery, Deployment-ийг ялгах
- GitHub Actions workflow-г хамгийн бага permission-тэй бичих
- Lint → strict typecheck → coverage → build → isolated E2E gate үүсгэх
- Failure artifact-ийг auth credential задруулахгүй хадгалах

---

## 1. CI/CD гэж юу вэ?

- **Continuous Integration (CI):** push/PR бүрд lint, typecheck, test, build автоматаар ажиллана.
- **Continuous Delivery:** шалгалт давсан immutable artifact production-д гаргахад бэлэн; approval байж болно.
- **Continuous Deployment:** шалгалт давсан artifact production-д автоматаар гарна.

```text
Commit → CI quality gate → artifact → staging → approval/automatic rule → production
              fail ───────→ merge/release зогсоно
```

Workflow-г branch protection дээр required check болгосны дараа л fail болсон CI merge-ийг хориглоно.

---

## 2. Эхний workflow

Repository-д шалгасан Node major-оо `.node-version`, dependency graph-ээ `package-lock.json`-д тогтоо. 2026-08-01 curriculum baseline:

```text
24
```

Шинэ төсөлд тухайн үеийн active LTS болон action major-ийг албан ёсны docs/release page-ээр нягтал.

`.github/workflows/test.yml`:

```yaml
name: Tests

on:
  push:
    branches: [main]
  pull_request:
    branches: [main]

permissions:
  contents: read

jobs:
  unit:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v6
      - uses: actions/setup-node@v6
        with:
          node-version-file: ".node-version"
          cache: "npm"
      - run: npm ci
      - run: npm run test:coverage
```

Энэ minimal workflow зөвхөн гадны database/secret шаардахгүй unit/component test-д хангалттай. Integration test орсон бол доорх full workflow-ийн service ба exact test env-ийг нэм. `npm ci`-д committed, шинэчилсэн lockfile шаардлагатай.

---

## 3. Workflow-ийн бүтэц ба permission

```yaml
name: ...
on: ...
permissions:
  contents: read
jobs:
  job-name:
    runs-on: ubuntu-latest
    steps:
      - uses: ...
      - run: ...
```

- `on` — trigger.
- `permissions` — автоматаар олгогдох `GITHUB_TOKEN`-ийн эрх. Default-ийг таахгүй, read-only хэрэгцээг explicit өг.
- `jobs` — тусгаар runner дээрх ажил.
- `steps` — action эсвэл shell command.
- Third-party action-ийг review хийж, байгууллагын эрсдэлийн шаардлагад commit SHA-аар pin хий.

Production deploy job-д л шаардлагатай permission-ийг job-level дээр нэм; test job-д write permission бүү өг.

---

## 4. Capstone CI: integration ба E2E database тусдаа

Доорх жишээ job бүрд isolated Mongo service асаана. API integration test `task_app_test`; Playwright нь GitHub run ID-аар нэрлэсэн шинэ `task_app_<run>_e2e` database ашиглана. Shared remote test database-г зэрэг PR-ууд reset хийхгүй.

```yaml
name: CI

on:
  pull_request:
    branches: [main]

permissions:
  contents: read

concurrency:
  group: ci-${{ github.workflow }}-${{ github.ref }}
  cancel-in-progress: true

jobs:
  quality-gate:
    runs-on: ubuntu-latest
    timeout-minutes: 25

    services:
      mongo:
        image: mongo:8.0
        ports:
          - 27017:27017
        options: >-
          --health-cmd "mongosh --quiet --eval 'db.runCommand({ ping: 1 })'"
          --health-interval 10s
          --health-timeout 5s
          --health-retries 5

    env:
      NODE_ENV: test
      TEST_MONGODB_URI: mongodb://127.0.0.1:27017/task_app_test
      E2E_RUN_ID: ${{ github.run_id }}-${{ github.run_attempt }}
      E2E_MONGODB_URI: mongodb://127.0.0.1:27017/task_app_${{ github.run_id }}-${{ github.run_attempt }}_e2e
      JWT_ISSUER: task-api-test
      JWT_AUDIENCE: task-web-test
      CLIENT_ORIGIN: http://127.0.0.1:4173
      LOG_LEVEL: warn
      PORT: 3000
      E2E_USER_EMAIL: e2e-user-a@example.test

    steps:
      - uses: actions/checkout@v6

      - uses: actions/setup-node@v6
        with:
          node-version-file: ".node-version"
          cache: "npm"

      - name: Generate job-scoped synthetic test secrets
        run: >-
          node -e "const { randomBytes } = require('node:crypto');
          const { appendFileSync } = require('node:fs');
          const jwt = randomBytes(32).toString('hex');
          const password = randomBytes(24).toString('base64url');
          process.stdout.write('::add-mask::' + jwt + '\n' +
          '::add-mask::' + password + '\n');
          appendFileSync(process.env.GITHUB_ENV,
          'JWT_SECRET=' + jwt + '\n' +
          'E2E_USER_PASSWORD=' + password + '\n');"

      - run: npm ci
      - run: npm run lint
      - run: npm run typecheck
      - run: npm run test:coverage
      - run: npm run build

      - run: npx playwright install --with-deps chromium

      - name: Build production-like E2E artifacts
        run: npm run build:e2e

      - name: Reset and seed guarded E2E database
        id: e2e-seed
        run: npm run test:e2e:reset

      - name: Run Chromium E2E
        run: npx playwright test --project=chromium --project=unauthenticated
        env:
          E2E_OTHER_USER_TASK_ID: ${{ steps.e2e-seed.outputs.other_user_task_id }}

      - name: Upload Playwright failure evidence
        if: failure()
        uses: actions/upload-artifact@v4
        with:
          name: playwright-failure-${{ github.run_id }}-${{ github.run_attempt }}
          path: |
            playwright-report/
            test-results/
          if-no-files-found: ignore
          retention-days: 7
```

`reset-e2e-db.mjs` deterministic seed ID-гаа GitHub output-д нууцгүй утгаар бичнэ:

```javascript
import { appendFileSync } from "node:fs";
import { e2eSeed } from "./e2e-seed-contract.mjs";

// guarded reset + seed амжилттай дууссаны дараа л:
if (process.env.GITHUB_OUTPUT) {
  appendFileSync(
    process.env.GITHUB_OUTPUT,
    `other_user_task_id=${e2eSeed.otherUserTaskId}\n`,
    "utf8",
  );
}
```

E2E setup project dependency нь Chromium-ийн өмнө нэг удаа login хийж `playwright/.auth/user.json` үүсгэнэ. Workflow зөвхөн `playwright-report/`, `test-results/` upload хийдэг; session cookie агуулсан `playwright/.auth/` artifact-д орохгүй.

`JWT_SECRET` болон `E2E_USER_PASSWORD` нь repository secret биш: job эхлэх бүрд санамсаргүй үүсэж, зөвхөн runner дээрх synthetic user/local Mongo-д хэрэглэгдээд job-той хамт хүчингүй болно. Тиймээс fork PR нь production/staging credential авахгүйгээр ижил test gate-ийг ажиллуулна. Test нь гадны paid/private API зайлшгүй дуудах бол fork PR-д secret өгөх бус fake/local service ашиглах, эсвэл зөвхөн trusted branch-ийн тусдаа workflow болго.

> Container image tag мөн dependency. Тогтвортой repository-д шалгасан digest/tag-аа update bot болон test-тэйгээр шинэчил; жишээний major/minor tag-г сохроор удаан хугацаанд бүү орхи.

---

## 5. Яагаад энэ дараалал вэ?

1. `npm ci` — lockfile зөрвөл эрт fail.
2. `lint` — хурдан static асуудал.
3. `typecheck` — strict TypeScript contract.
4. `test:coverage` — unit/integration behavior + threshold.
5. `build` — deploy artifact үүсэхийг батална.
6. `build:e2e` + Playwright — compiled/preview stack дээр critical journey.

Алхам бүр өөр command учраас failure хаана гарсныг хурдан олно. E2E build болон үндсэн build нэг artifact бол project дээрээ duplicate build-ийг арилгаж, яг шалгасан artifact-аа reuse/promote хий.

---

## 6. Secret ба untrusted PR

Дээрх local Mongo baseline-д repository secret шаардлагагүй. Job-scoped synthetic утгуудыг `GITHUB_ENV`-ээр үүсгэсэн тул fork PR дээр ч quality gate fail-closed ажиллана. Харин staging deploy эсвэл гадны managed test service үнэхээр credential шаардвал GitHub repository/environment secret-д зөвхөн тэр **хамгийн бага эрхтэй** credential-ийг хадгал:

```text
STAGING_DEPLOY_CREDENTIAL
MANAGED_TEST_SERVICE_TOKEN
```

- Secret-ийг command line-д echo хийхгүй, report/artifact-д оруулахгүй.
- Fork PR-д repository/environment secret автоматаар өгөхгүй; `pull_request_target`-аар untrusted PR code checkout хийгээд privileged command ажиллуулахгүй.
- Production deploy credential-ийг test workflow-д бүү өг.
- Production job-д protected environment, approval, хамгийн бага permission, боломжтой бол short-lived OIDC credential хэрэглэ.
- Secret masking-д дангаар найдахгүй; application logger cookie/token/password-ийг redact хийнэ.

Remote managed DB зайлшгүй бол `TEST_MONGODB_URI` болон per-run DB үүсгэдэг `E2E_MONGODB_BASE_URI`-г тусдаа хамгийн бага эрхтэй credential болго. Нэг тогтмол `E2E_MONGODB_URI`-г зэрэг workflow-д reset хийлгэж болохгүй.

---

## 7. Artifact ба failure diagnosis

`if: failure()` нь хэрэгтэй failure evidence-г хадгалж, successful run бүрт unnecessary artifact үүсгэхгүй. `if: always()` ашиглавал өмнөх алхам cancel болсон эсэхийг бодож, auth state/secret path ороогүйг шалга. Дээрх автомат upload нь зөвхөн тухайн job-д үүссэн synthetic identity/session хэрэглэсэн үед зориулагдсан; production/staging credential эсвэл бодит PII ашигласан run-ийн trace/video-г автоматаар upload хийж болохгүй.

Artifact-д:

- `playwright-report/` — HTML report;
- `test-results/` — screenshot, video, trace

орно. Trace/network attachment-д cookie/header орж болдог. Job дуусахад backend, local DB, random signing secret устах ч artifact-ийн access, retention-ийг хязгаарлаж, `.auth`, `.env`, log dump ороогүйг тогтмол шалга. Илүү хатуу орчинд trace/video-г upload хийхээс өмнө байгууллагын scrubber-ээр цэвэрлэх эсвэл бүр disabled байлга. Coverage report хэрэгтэй бол тусдаа нэр/path/retention-тай upload хий.

---

## 8. CD: шалгасан artifact-аа гаргах

Provider-ийн Git integration эсвэл workflow deploy job аль нь ч бай:

1. CI pass болсон exact commit/artifact/image digest сонго.
2. Staging deploy → readiness → smoke/E2E.
3. Protected production environment approval/automatic policy.
4. Production deploy → readiness/smoke/metrics.
5. Error/latency босго муудвал өмнөх artifact руу rollback.

Deploy action-д `contents: read`-ээс өөр permission хэрэгтэй бол тухайн job дээр яг шаардлагатайг нь нэм. Repository бүх workflow-д өргөн write permission бүү өг.

---

## 📝 Дүгнэлт

- CI нь required branch check-тэй хосолж байж merge gate болно.
- Workflow top-level `permissions: contents: read`; deploy эрхийг зөвхөн deploy job-д нэмнэ.
- `TEST_MONGODB_URI` integration-д, run-specific `E2E_MONGODB_URI` Playwright-д хэрэглэгдэнэ.
- E2E compiled/preview servers дээр ажиллаж, auth storage state artifact-д ордоггүй.
- Artifact path explicit, retention богино, failure үед оношлох нотолгоо үлдээнэ.
- CD нь шинээр build хийх бус шалгасан immutable artifact-ийг promote хийнэ.

## ✅ Дасгал

1. `.node-version`, lockfile, read-only permission бүхий minimal workflow үүсгэ.
2. Lint → strict typecheck → coverage → build дараалал нэмж required check болго.
3. Local Mongo service дээр `TEST_MONGODB_URI` ба run-specific `E2E_MONGODB_URI` тусдаа тохируул.
4. Chromium + unauthenticated Playwright projects ажиллуулж failure artifact upload хий.
5. Artifact дотор `playwright/.auth`, `.env`, log dump, production credential/PII байхгүйг шалга; trace-д job-scoped session орж болох эрсдэлийн retention/access эсвэл scrub/disable бодлогоо тэмдэглэ.
6. Fork PR secretгүй үед ямар job ажиллах policy-гаа баримтжуул.
7. Staging approval, readiness/smoke, production rollback бүхий CD flow зур.

---

➡️ Дараагийн хичээл: [`09-docker-intro.md`](./09-docker-intro.md)

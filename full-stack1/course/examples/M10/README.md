# M10 — Тест, бодит DB/browser ба CI-ийн заасан жижиг жишээ

Энэ хавтас нь суралцагчийн P2-ийн бэлэн шийдэл биш. [M10 lessons](../../lessons/M10/M10-01.md)-ийн function/component/HTTP/DB/browser/CI заагийг ажиллуулж харах материал. Auth/API нь **M09-ийн бодит factory-г import** хийнэ; DB нь зөвхөн M10-ийн өөрийн `fullstack_m10_test`. Test-only HTML adapter нь signup/login/create/title edit/client search/logout холбоог шалгадаг, бүрэн app/layout/router биш.

## Local dependency setup

Node **24.13.1**, npm **11.8.0** дээр шалгасан. PowerShell-д repo root-оос:

```powershell
Set-Location .\course\examples\M10
$env:npm_config_cache = Join-Path (Get-Location) '.npm-cache'
npm.cmd ci --ignore-scripts
npm.cmd ci --ignore-scripts --prefix ../M09
npm.cmd test
npm.cmd run test:coverage
npm.cmd run lint
npm.cmd run typecheck
npm.cmd run build
npm.cmd run ci:check
```

Cache absolute M10 дотор тул prefix install-ийн cwd-ээс үл хамаарна; global install/Administrator эрх шаардлагагүй. M09 source нь өөр хавтсандаа module resolution хийдэг учраас M10-ийн node_modules дангаараа хүрэхгүй. Install script ажиллуулахгүйгээр энэ dependency багц local-д шалгагдсан. npm package/lockfile-ийг хоёул хадгал; lock зөрсөн бол `ci` унаж байгааг шалтгаангүй `install`-аар далд өөрчлөхгүй.

Гол хувилбар: React19.3.1, Vitest/coverage5.0.5, Testing Library React16.3.3/user-event14.6.8/jest-dom7.0.1, jsdom27.4.0, TypeScript6.0.3, Vite8.3.5, Playwright1.58.2, pg8.23.1. Тодорхой exact хувилбарууд package/lock-д бий. jsdom-ийн илүү шинэ хувилбарын engine энэ Node patch-д таараагүй тул нийцсэн27.4.0-ийг хэрэглэсэн; бүх latest major-ийг сохроор сонгоогүй.

## Жинхэнэ DB/HTTP/E2E

Эхлээд [M07 README](../M07/README.md)-ийн зөвхөн course-owned local cluster-ийг бэлтгэж ажиллуул. Тэр cluster нь `127.0.0.1:55437`; M10 prepare script local marker ба server-ийн data_directory-г тулгана. Cluster байхгүй бол DB command унах нь хэвийн; дурын production URL тавьж нөхөхгүй.

M10 хавтсандаа:

```powershell
npm.cmd run db:prepare
$env:M10_TEST_DATABASE_URL = 'postgresql://course_student@127.0.0.1:55437/fullstack_m10_test'
npm.cmd run test:api
npm.cmd run test:api -- --sequence.shuffle --sequence.seed=42
npx.cmd playwright install chromium
npm.cmd run test:e2e
npx.cmd playwright show-report
```

`db:prepare` нь **зөвхөн өөрийн шинэ DB** байгуулна; unknown existing DB-г adopt/drop/reset хийхгүй. M07-ийн `fullstack_course_test`, M08-ийн DB/seed/public schema-г цэвэрлэхгүй. Test fixture нь M10 DB дэх `m09_demo` schema-д өөрийн random-prefix users ба per-run session table хэрэглээд зөвхөн тэр run-ийн өгөгдлийг цэвэрлэнэ. Marker шалгахын өмнө destructive cleanup хийхгүй. Force-kill afterEach-ийг тасалж dummy үлдэгдэл үлдээж болохыг бод; бүх schema-г таамгаар устгахгүй.

URL query/hash/password/wrong scheme/host/port/user/DB reject. `pg`-д raw URL дамжуулахгүй, тогтсон local options шинээр байгуулж ambient PG* target/credential/options override-оос салгасан. DB-д холбогдсоны дараа name/role/purpose marker батална. Эдгээр нь хяналттай local fixture-ийн boundary, arbitrary DB manager биш.

API test нь port0-оор сул HTTP port сонгоно. E2E өөрөө `127.0.0.1:4196` дээр fixture server эхлүүлж хаана; тэр port сул байх хэрэгтэй. **E2E-тэй зэрэг manual fixture ажиллуулахгүй.** Manual үзэхэд `npm.cmd run fixture`; browser-оор хэвлэсэн URL нээ, Ctrl+C-ээр хаа. Тусгай email/password local memory-д үүсдэг; бодит credential бүү ашигла. Test limit өндөр болгосон нь functional isolation-ийн сонголт; rate-limit behavior-ийн баталгаа нь M09-ийн өөрийн tests.

## Файл ба шалгалтын хүрээ

| Файл/command | Юуг шалгах вэ? |
|---|---|
| `src/logic.ts` | Query normalize/filter, readonly Task, display label |
| `src/TaskPreview.tsx` | Form validation/loading/success/error/retry; injected load prop |
| `src/cache.ts`, `src/search-index.ts` | Teaching-only TTL ба normalized-title snapshot; expiry/invalidation/rebuild |
| `npm.cmd test` | Unit/component: Node+jsdom; server/browser layout биш |
| `npm.cmd run test:coverage` | Зөвхөн `src/**/*.{ts,tsx}` дөрвөн source файл; thresholds дөрвүүл80 |
| `npm.cmd run test:api` | Жинхэнэ M09 HTTP/auth/schema/owner SQL + өөрийн PostgreSQL |
| `npm.cmd run test:e2e` | Жинхэнэ Chromium→test-only UI→M09 API→M10 DB; A/B, logout, keyboard |
| `npm.cmd run dev` | Port4194 дээр local invented-data component demo, auth/API холбоогүй |
| `npm.cmd run ci:check` | Example YAML syntax ба сонгосон stage/order/permission/port/artifact contract |

Test fixture UI, drivers/config, dependency болон import хийсэн M09 auth source нь M10-ийн **unit/component coverage denominator-д ороогүй**. Энэ нь бүх курс/P2/security-ийн coverage гэж нэрлэхгүй. TS source/TSX tests strict tsc-аар, JS scripts/support/config ESLint-аар шалгагдана; lint хүрээ бүх файл гэж дөвийлгөхгүй.

`test/vitest-matchers.d.ts` нь Vitest5-ийн matcher interface-д jest-dom matcher-ийн typing холбосон жижиг adapter. Runtime matcher setup `test/setup.ts`-д. Runtime тест pass байсан ч typecheck-ийг алгасалгүй нийцлийг зассан. `vi.fn` mock зөвхөн TaskPreview-ийн load-ийг орлуулна; real API/E2E-д API intercept/login bypass хэрэглээгүй.

## Бодит RED ба оношлох тусдаа specimen

Зохиох явцын functional RED: empty form submit-д accessible alert байхгүйгээс component test унасан. Behavior нэмсний дараа ногоон болсон. Одоогийн хэвийн source нь GREEN хувилбар.

Trace оношлох тусдаа intentionally wrong heading test:

```powershell
npm.cmd run test:e2e:red
npx.cmd playwright show-trace '.\test-results-red\<бодит-хавтас>\trace.zip'
```

Энэ command **1failed/exit1 байх ёстой**; normal E2E-д ордоггүй. Test actual heading-ээс өөр expected асуудаг тул тестийн алдаа, бүтээгдэхүүний bug биш. Error-context.md, screenshot, trace гаргана. `test-results-red` дэх бодит хавтасны нэрийг ашигла. Screenshot/error context-ийг зохиох үед нээж шалгасан; liveCI trace гэж нэрлэхгүй.

## Хэмжилт ба freshness

```powershell
npm.cmd run measure
```

Дээрх DB env/setup хэрэгтэй. Command20,000 зохиомол Task, sample бүр80 query,3 sample; baseline ба normalized-title snapshot-ийн үр дүнгийн id тэнцлийг шалгана. Мөн нэг authenticated HTTP GET болон өөрийн DB-ийн SELECT-д EXPLAIN ANALYZE/BUFFERS авна. Generated output `artifacts/measurements.json`; тухайн зохиосон үеийн sanitized sample нь [evidence/measurements-2026-10-30.json](evidence/measurements-2026-10-30.json).

Энэ нь production benchmark/throughput биш. Index build/memory нэмэлт; хайлт O(n) хэвээр; title өөрчлөгдөхөд snapshot rebuild хэрэгтэй. TTL helper API/auth response-д хэрэглэгдээгүй, deep clone/freeze/size bound/evictionгүй. Browser flow resource timing-ийг test-results дотор JSON attachment болгоно; өөр run-ийн HTTP/SQL/browser хугацааг нэг request breakdown гэж нийлүүлэхгүй. [M10-05](../../lessons/M10/M10-05.md)-д тайлбарлав.

## CI-ийн идэвхгүй жишээ

[ci/github-actions.example.yml](ci/github-actions.example.yml)-ийг root `.github/workflows` рүү энэ бэлтгэлээр хуулж идэвхжүүлээгүй. Ubuntu PostgreSQL service loopback55437, M09+M10 clean install, coverage/API/build/Chromium E2E ба always-upload artifact3өдөр гэсэн дараалалтай. `--ci-service` bootstrap нь `CI=true` ephemeral runner-д Windows M07 marker шаардахгүй; fixed local target/admin identity/DB ownership/runtime marker шаарддаг хэвээр.

Trust auth нь зөвхөн хаягдах loopback dummy service-д; public DB deployment recipe биш. Actions official docs/runner source ба Docker port syntax-тай тулгаж, YAML/config contract local check pass. **GitHub руу push, live CI, Ubuntu Docker service run хийгээгүй.** Linux/path/registry/action runtime-ийн бодит баталгаа үлдсэн; workflow файл байгаа нь ногоон run биш. Одоогийн commit-ийн live check-ийг өөрийн repo дээр хэрэгжүүлж нотол.

## 2026-10-30-ны баталгаажуулалт

Windows, Node24.13.1/npm11.8.0, course-owned PostgreSQL18 дээр:

- Unit/component6 tests/2files PASS; `src` дөрвөн файлын statements41/41, branches25/25, functions19/19, lines33/33 буюу тус бүр100%.
- Real API/DB3 tests/1file PASS; shuffled seed42 мөн PASS. Invalid400-ийн дараа өгөгдөл өөрчлөгдөөгүй read assertion орсон.
- Real Chromium E2E2 tests PASS, auth/create/edit/search/owner/logout ба keyboard/focus; API timing attachment үүссэн.
- Lint, strict typecheck, Vite build, YAML/config contract PASS. Expected-fail locator specimen1FAILED/exit1, trace/error context/screenshot бодитоор үүссэн.
- Manual fixture smoke: root200, expected heading/CSP, unauthenticated API401; хаасны дараа listener4196 байхгүй, M10 DB-ийн бусад connection0, run-ийн users/session tables0.
- Measurements нь хадгалсан sample-ийн тухайн local run; өөрийн run-ийн тоо ялгаатай байна. npm audit-ийн snapshot нь бүрэн vulnerability audit эсвэл threat-model баталгаа биш.

Энэ материал зохиогдож, тестүүд ажилласнаар суралцагчийн бие даасан чадвар/CI/deployment батлагдахгүй. Өөрийн P2-ийн acceptance ба нотолгоог [CHECKPOINT](../../lessons/M10/CHECKPOINT.md)-оор гарга.

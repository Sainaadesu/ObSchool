# Full-stack хичээлүүд

Төлөвлөгөөний **D00 + 72 хичээл, 12 модулийн бие даасан шалгалт**. Бэлтгэсэн материал ба таны эзэмшсэн ахиц тусдаа. Хяналт/ажиллуулсан жишээний нотолгоо: [BUILD_STATUS](BUILD_STATUS.md); таны ахиц: [PROGRESS](../PROGRESS.md).

Эхлэх: [D00 — Түвшин тогтоох](lessons/D00.md). AI багшид [AI_TUTOR_GUIDE](../AI_TUTOR_GUIDE.md), [төлөвлөгөө](../FULLSTACK_PLAN.md), хамгийн сүүлийн ахиц болон тухайн хичээлийн файлыг өг. Нэг удаад нэг ID үзнэ. Файл уншдаггүй AI-д тухайн агуулгыг хуулж өгнө.

Хичээл бүрд зорилго/урьдчилсан нөхцөл, учир холбоотой тайлбар, жижиг жишээ, тусламжтай дасгал, өөрчилсөн бие даах ажил, шалгах кейс, алдаа оношлох ба эх сурвалж бий. Жишээ багцууд таны P1/P2/P3-ийн өөрийн ажлыг орлохгүй.

## Нэг хичээлээр ажиллах дараалал

1. **Хаанаас үргэлжлүүлэхээ тогтоо.** Анх эхэлж байвал D00; үргэлжлүүлж байвал PROGRESS дахь сүүлийн нотолгоо, дараагийн ID-г хар. Хичээлийн prerequisite дотор мэдэхгүй зүйл байвал холбогдох өмнөх нэгжийн тэр хэсгийг нөхнө.
2. **Жижиг жишээг мөрдөж унш.** Нэг оролтын утгыг сонгоод, код/үйлдлийн дараа юу болохыг эхлээд таа. Дараа нь [тухайн жишээний заавраар](#жишээг-ажиллуулах) ажиллуулж, бодит үр дүнтэй харьцуул. Зөрвөл хамгийн эхэнд өөр болсон алхмыг ол.
3. **Дадлагаа өөрийн файлд хий.** Заасан жишээний өөрчлөлтгүй хувилбарыг харьцуулахад үлдээгээд, дасгалаа өөрийн тусдаа хавтас эсвэл repo-д бич. Жишээнээс авсан helper, багшаас авсан hint-ээ тэмдэглэ. Бие даах ажилд жишээний нэрийг л солих бус, шаардлага өөрчлөгдөхөд шийдлээ тохируулна.
4. **Нотолгоогоо шалгаад зогс.** Зөв, буруу, заагийн оролтоор өөрийн кодыг шалгаж, яагаад ийм үр дүн гарсныг тайлбарла. Нэгжийн checklist ба модулийн checkpoint хоёр тусдаа. Дараагийн удаа үргэлжлүүлэхэд хэрэгтэй ID, тусламжийн хэмжээ, command/output, дутуу зүйлээ PROGRESS-д хадгал.

Хичээл унших, дасгал хийхэд нэгээс олон суулт шаардагдаж болно. Нэг ID-г заавал нэг өдөрт дуусгах шаардлагагүй; дуусаагүй алхмаасаа үргэлжлүүлнэ.

12 модулийн гол ойлголтод өөрийн хариуг тулгах нээгддэг тайлбар нэмсэн. Эхлээд асуултад өөрөө хариулаад, дараа нь хичээлийн `<details>` хэсгийг нээ. Аль ойлголтоо нөхөхөө [доорх хүснэгтээс](#гацсан-үед-хаашаа-буцах-вэ) сонгож болно.

## Хичээлийн индекс

| ID | Хичээлийн гол сэдэв | Материал |
|---|---|---|
| M01-01 | Browser/server, URL/domain/DNS, HTTP/HTTPS; файл ба процесс, terminal, Node/npm, DevTools | [Хичээл](lessons/M01/M01-01.md) |
| M01-02 | Semantic HTML, headings, links/images, form/label, үндсэн metadata | [Хичээл](lessons/M01/M01-02.md) |
| M01-03 | Cascade/specificity, box model, Flex/Grid, responsive layout, focus/contrast | [Хичээл](lessons/M01/M01-03.md) |
| M01-04 | Git status/diff/add/commit/log, .gitignore, branch, remote; README | [Хичээл](lessons/M01/M01-04.md) |
| M02-01 | Values/types, variable, coercion, equality, null/undefined, truthiness | [Хичээл](lessons/M02/M02-01.md) |
| M02-02 | Condition/loop/function, input/output, scope, closure, callback | [Хичээл](lessons/M02/M02-02.md) |
| M02-03 | Array/object/reference, copy, destructuring, spread; mutation-гүй шинэчлэлт | [Хичээл](lessons/M02/M02-03.md) |
| M02-04 | map/filter/find/reduce, sort, modules/import/export | [Хичээл](lessons/M02/M02-04.md) |
| M02-05 | Алдаа унших, debugger/breakpoint, call stack, try/catch; өгөгдөлд итгэх зааг | [Хичээл](lessons/M02/M02-05.md) |
| M02-06 | Массив, Map/Set, хайлт, эрэмбэ, Big O-ийн суурь; composition, object/class-ийн ялгаа | [Хичээл](lessons/M02/M02-06.md) |
| M02-07 | npm scripts/lockfile, lint/format, Vitest, unit test; RED → GREEN → refactor | [Хичээл](lessons/M02/M02-07.md) |
| M03-01 | DOM — хуудасны элементүүдийг кодоос олох/өөрчлөх; өгөгдөл ба дэлгэцийн ялгаа | [Хичээл](lessons/M03/M03-01.md) |
| M03-02 | Event, bubbling/delegation, form submit, validation, focus | [Хичээл](lessons/M03/M03-02.md) |
| M03-03 | JSON, localStorage, сериалчлах, өгөгдлийн алдаа | [Хичээл](lessons/M03/M03-03.md) |
| M03-04 | Callback → Promise → async/await; event loop-ийн суурь | [Хичээл](lessons/M03/M03-04.md) |
| M03-05 | fetch, URL/query, HTTP method/status/header, response.ok, origin/CORS-ийн эхлэл | [Хичээл](lessons/M03/M03-05.md) |
| M03-06 | Browser дахь нэгтгэл, DevTools Network/Storage; эхний жижиг Playwright тест | [Хичээл](lessons/M03/M03-06.md) |
| M04-01 | Compile-time/runtime, inference, annotation, strict mode | [Хичээл](lessons/M04/M04-01.md) |
| M04-02 | Object/array/function types, type/interface, readonly | [Хичээл](lessons/M04/M04-02.md) |
| M04-03 | Union, optional/null, narrowing, discriminated union, unknown | [Хичээл](lessons/M04/M04-03.md) |
| M04-04 | JSON зэрэг гаднын өгөгдөл, runtime schema validation; энгийн generic | [Хичээл](lessons/M04/M04-04.md) |
| M04-05 | Project structure, tsconfig, build/typecheck/test тусдаа шалгалт | [Хичээл](lessons/M04/M04-05.md) |
| M05-01 | Vite React/TS эхлэл, component, JSX, props; rendering | [Хичээл](lessons/M05/M05-01.md) |
| M05-02 | State, render snapshot, event, immutable update | [Хичээл](lessons/M05/M05-02.md) |
| M05-03 | Controlled form, list/key, conditional rendering, derived values | [Хичээл](lessons/M05/M05-03.md) |
| M05-04 | Lifting state, reducer хэрэгтэй үе, composition, custom hook-ийн суурь | [Хичээл](lessons/M05/M05-04.md) |
| M05-05 | Effect зөв хэрэглэх, dependency, cleanup, fetch cancellation; server state ба local UI state | [Хичээл](lessons/M05/M05-05.md) |
| M05-06 | Client-side routing, URL params/query, not-found, form/focus accessibility | [Хичээл](lessons/M05/M05-06.md) |
| M05-07 | Component behavior tests, loading/empty/error UI, responsive давталт | [Хичээл](lessons/M05/M05-07.md) |
| M06-01 | Node vs browser, process/env, ESM, asynchronous I/O, event loop | [Хичээл](lessons/M06/M06-01.md) |
| M06-02 | HTTP request/response, method/status/header/body; жижиг raw server → Express | [Хичээл](lessons/M06/M06-02.md) |
| M06-03 | REST resource, CRUD, route, params/query/body, pagination contract | [Хичээл](lessons/M06/M06-03.md) |
| M06-04 | Middleware, runtime schema, body limits, sort/filter allowlist, rate limits | [Хичээл](lessons/M06/M06-04.md) |
| M06-05 | Route/service/data-access зааг, error handling, safe logging/config | [Хичээл](lessons/M06/M06-05.md) |
| M06-06 | API integration test, request fixture, validation/error regression | [Хичээл](lessons/M06/M06-06.md) |
| M07-01 | Table/row/column, өгөгдлийн төрөл, primary/foreign key, NULL | [Хичээл](lessons/M07/M07-01.md) |
| M07-02 | SELECT/WHERE/ORDER BY/LIMIT, INSERT/UPDATE/DELETE | [Хичээл](lessons/M07/M07-02.md) |
| M07-03 | JOIN, GROUP BY, aggregates, NULL semantics | [Хичээл](lessons/M07/M07-03.md) |
| M07-04 | Normalization-ийн суурь, unique/not-null/check/FK; migrations/seed | [Хичээл](lessons/M07/M07-04.md) |
| M07-05 | Transaction, commit/rollback, concurrent update, isolation; row lock/atomic conditional update-ийн суурь | [Хичээл](lessons/M07/M07-05.md) |
| M07-06 | Index, EXPLAIN, query cost, pagination; хэмжээд сайжруулах | [Хичээл](lessons/M07/M07-06.md) |
| M07-07 | `pg` pool, parameterized query, repository/data access, DB integration tests | [Хичээл](lessons/M07/M07-07.md) |
| M08-01 | API contract, env-ийн public/private ялгаа, local dev proxy/CORS | [Хичээл](lessons/M08/M08-01.md) |
| M08-02 | Query ба өөрчлөлтийн хүсэлт, refresh/refetch, error mapping, duplicate submit | [Хичээл](lessons/M08/M08-02.md) |
| M08-03 | Search/filter/sort/pagination URL ба сервертэй нийцэх; date/time/UTC | [Хичээл](lessons/M08/M08-03.md) |
| M08-04 | Нэг боломжийг бүх давхаргад нэмэх; migration ба API нийцэл | [Хичээл](lessons/M08/M08-04.md) |
| M08-05 | Git branch/PR, merge conflict, review, README/API жишээ | [Хичээл](lessons/M08/M08-05.md) |
| M09-01 | Юуг хэнээс хамгаалах вэ; authentication vs authorization; trust boundary | [Хичээл](lessons/M09/M09-01.md) |
| M09-02 | Register/login, password hashing ба encryption ялгаа, maintained library, validation/rate limit | [Хичээл](lessons/M09/M09-02.md) |
| M09-03 | Server-side session + HttpOnly/Secure/SameSite cookie, rotation, expiry, logout | [Хичээл](lessons/M09/M09-03.md) |
| M09-04 | Өгөгдлийн эзэмшил, role, least privilege; request бүрд серверийн эрх шалгах | [Хичээл](lessons/M09/M09-04.md) |
| M09-05 | XSS, CSRF, SQL injection, CORS ялгаа; аюулгүй render/headers | [Хичээл](lessons/M09/M09-05.md) |
| M09-06 | Secret/env, public bundle, dependency audit/update, sensitive error/log | [Хичээл](lessons/M09/M09-06.md) |
| M09-07 | Account lifecycle, password change/reset-ийн зарчим, session revoke; security review | [Хичээл](lessons/M09/M09-07.md) |
| M10-01 | Unit/integration/E2E-ийн ялгаа, risk-based test plan, coverage | [Хичээл](lessons/M10/M10-01.md) |
| M10-02 | Function/component tests, async/mock, test isolation | [Хичээл](lessons/M10/M10-02.md) |
| M10-03 | Жинхэнэ test DB, API integration, fixture/cleanup, auth negative cases | [Хичээл](lessons/M10/M10-03.md) |
| M10-04 | Playwright E2E, roles/labels locator, web-first assertions, traces | [Хичээл](lessons/M10/M10-04.md) |
| M10-05 | Keyboard/focus audit; browser/network/SQL хэмжилт, bottleneck; caching-ийн freshness | [Хичээл](lessons/M10/M10-05.md) |
| M10-06 | CI: clean install → lint/typecheck → test/coverage → build → E2E; review | [Хичээл](lessons/M10/M10-06.md) |
| M11-01 | Dev/build/production, process/port/env, Linux path/permissions, logs; image/container/volume | [Хичээл](lessons/M11/M11-01.md) |
| M11-02 | Domain/DNS/TLS, hosting сонгох, same-origin deployment, reverse proxy; migration/seed | [Хичээл](lessons/M11/M11-02.md) |
| M11-03 | Deployment pipeline, health/readiness, graceful shutdown, minimal observability | [Хичээл](lessons/M11/M11-03.md) |
| M11-04 | Backup/restore, release/rollback, migration-ийн өгөгдөлд үзүүлэх нөлөө | [Хичээл](lessons/M11/M11-04.md) |
| M11-05 | Release checklist, smoke test, runbook, operational cost/limits | [Хичээл](lessons/M11/M11-05.md) |
| M12-01 | Асуудал, хэрэглэгч, scope, user stories, acceptance criteria | [Хичээл](lessons/M12/M12-01.md) |
| M12-02 | UI sketch, schema/relationship, API contract, security/test төлөвлөгөө | [Хичээл](lessons/M12/M12-02.md) |
| M12-03 | Нэг бүтэн vertical slice: login → эвент → бүртгэл → DB | [Хичээл](lessons/M12/M12-03.md) |
| M12-04 | Үлдсэн MVP, эрх, багтаамж, давхардал/зэрэг хүсэлт | [Хичээл](lessons/M12/M12-04.md) |
| M12-05 | Unit/integration/E2E, хүртээмж/security review, хэмжилт | [Хичээл](lessons/M12/M12-05.md) |
| M12-06 | Deployment, migration, backup/restore, README/API/runbook | [Хичээл](lessons/M12/M12-06.md) |
| M12-07 | Тайлбарлан хамгаалах, гэнэтийн өөрчлөлт, засвар үйлчилгээ | [Хичээл](lessons/M12/M12-07.md) |

## Модулийн бие даасан шалгалтууд

- [M01 checkpoint](lessons/M01/CHECKPOINT.md)
- [M02 checkpoint](lessons/M02/CHECKPOINT.md)
- [M03 checkpoint](lessons/M03/CHECKPOINT.md)
- [M04 checkpoint](lessons/M04/CHECKPOINT.md)
- [M05 checkpoint](lessons/M05/CHECKPOINT.md)
- [M06 checkpoint](lessons/M06/CHECKPOINT.md)
- [M07 checkpoint](lessons/M07/CHECKPOINT.md)
- [M08 checkpoint](lessons/M08/CHECKPOINT.md)
- [M09 checkpoint](lessons/M09/CHECKPOINT.md)
- [M10 checkpoint](lessons/M10/CHECKPOINT.md)
- [M11 checkpoint](lessons/M11/CHECKPOINT.md)
- [M12 checkpoint](lessons/M12/CHECKPOINT.md)

## Жишээг ажиллуулах

Курсийн **үндсэн хавтас** гэдэг нь `FULLSTACK_PLAN.md` ба `course` хавтас зэрэгцэн байгаа байрлал. Командын дээр «үндсэн хавтсаас» гэвэл тэндээс, «Mxx хавтсанд» гэвэл `course/examples/Mxx` дотроос ажиллуулна. Terminal-ийн одоогийн байрлалыг `Get-Location`-оор харж болно. Нэг terminal-д хийсэн `Set-Location` болон `$env:...` тохиргоо өөр terminal-д автоматаар үйлчлэхгүй.

| Жишээний заавар | Юуг ажиллуулж харах вэ? |
|---|---|
| [M01 — HTML/CSS ба HTTP](examples/M01/README.md) | Package суулгахгүй локал хуудас, form, layout |
| [M02 — JavaScript](examples/M02/README.md) | Жижиг Node жишээнүүд; сүүлийн нэгжид lint, unit test |
| [M03 — Browser ба fetch](examples/M03/README.md) | DOM/event/storage, хяналттай HTTP хариу, эхний browser test |
| [M04 — TypeScript](examples/M04/README.md) | Төрөл шалгах, build, runtime test, demo |
| [M05 — React](examples/M05/README.md) | Тус тусын state/form/effect/router жишээ; бүрэн P2 апп биш |
| [M06 — Node ба API](examples/M06/README.md) | Raw HTTP → Express; өгөгдөл нь санах ойд |
| [M07 — PostgreSQL](examples/M07/README.md) | Курсийн тусгаарласан DB, SQL, transaction, query хэмжилт |
| [M08 — React → API → DB](examples/M08/README.md) | Бодит DB-ээс унших урсгал; create/edit-ийг өөрийн P2-д холбоно |
| [M09 — Нэвтрэлт ба эрх](examples/M09/README.md) | Session хадгалдаг API ба хүсэлт турших жижиг UI |
| [M10 — Тест ба хэмжилт](examples/M10/README.md) | Unit/component/API/E2E; E2E-ийн UI нь турших зориулалттай |
| [M11 — Ажиллуулах ба сэргээх](examples/M11/README.md) | Локал TLS/proxy, backup/restore, кодын хувилбар буцаах |

Эдгээр нь ойлголт тайлбарлах тусдаа багцууд. M05-ийн UI, M06-ийн API, M07-ийн DB-г өөрчлөлтгүй зэрэг асааснаар бүрэн P2 автоматаар холбогдохгүй; тэр холбоог M08–M09-д өөрийн төсөлдөө хийнэ. [M12](lessons/M12/M12-01.md)-т өөр домэйнтэй P3-аа шаардлагаас нь эхэлж бие даан бүтээнэ.

Заавар бүр өөрийн setup/команд, хувилбар, баталсан хүрээг хэлнэ. M07-оос хойших DB жишээнүүд үндсэн `5432` портыг ашиглахгүй, курсийн тусгаарласан `55437` кластерын өөр өөр demo/test сан, schema-тай ажиллана. Тухайн README-д заасан санг хэрэглэ; өөр модулийн URL-ийг таамгаар сольж болохгүй. Жишээний localhost/fixture хамгаалалтыг production config гэж зөөхгүй.

Хичээлд “хүлээгдсэн” ба “бодитоор ажиллуулсан” үр дүнг ялгасан. Local CI/Docker/TLS rehearsal нь live CI/public HTTPS эсвэл таны эзэмшлийг дангаараа батлахгүй. Үүнийг CHECKPOINT дээр өөрийн evidence-ээр нөхнө.

## Гацсан үед хаашаа буцах вэ?

Доорх нь бүтэн модулийг дахин эхлэх заавар биш. Өөрийн код/тайлбарын хамгийн эхний зөрүүтэй алхамд таарах нэгжийг сонго; жишээг нь мөрдөөд, дараа нь анхны ажилдаа буц. Нээгддэг тайлбарыг уншсанаар бие даасан ажлаа тэнцсэнд тооцохгүй.

| Гацсан байдал | Нөхөх гол ойлголт, хариугаа тулгах нэгж |
|---|---|
| Файл байгаа ч хуудас нээгдэхгүй; 404 ба холболтын алдаа холилдов | [Файл → процесс → HTTP хариу](lessons/M01/M01-01.md) |
| Шинэ жагсаалт гаргасан ч хуучин ажлын утга өөрчлөгдөв | [Объектын холбоо, хуулбар, immutable шинэчлэлт](lessons/M02/M02-03.md) |
| Дараа ирэх утгыг шууд хэрэглэв; log-ийн дараалал ойлгомжгүй | [Promise, await, event loop](lessons/M03/M03-04.md) |
| TypeScript зөв гэж байхад гаднын өгөгдөл app-ыг эвдэв | [JSON бичиглэл ба runtime schema](lessons/M04/M04-04.md) |
| Сонголтоо сольсон ч өмнөх удаан хүсэлт шинэ дэлгэцийг дарав | [Effect cleanup, abort ба active guard](lessons/M05/M05-05.md) |
| Хоосон page-ийг алдаа гэж үзэв; offset/limit/total зөрөв | [API гэрээ ба шүүх → эрэмбэлэх → хуудаслах](lessons/M06/M06-03.md) |
| Transaction хэрэглэсэн ч нэг нөөцийг давхар захиалав | [Зэрэг хүсэлт, atomic update, retry](lessons/M07/M07-05.md) |
| Хариу тасарсны дараа хадгалсан эсэхийг мэдэхгүй байна | [Өөрчлөх хүсэлт, refetch, тодорхойгүй үр дүн](lessons/M08/M08-02.md) |
| Нэвтэрсэн хэрэглэгч бусдын ID-гаар өгөгдөлд хүрэв | [Request бүрийн owner/permission шалгалт](lessons/M09/M09-04.md) |
| Тест ногоон ч бодит холбоос эвдэрсэн; coverage-ийг хэт дүгнэв | [Тестийн хүрээ, эрсдэл ба coverage](lessons/M10/M10-01.md) |
| Backup файл бий ч сэргэсэн нь тодорхойгүй; код буцаагаад data засарсангүй | [Restore-ийн нотолгоо ба код/data rollback](lessons/M11/M11-04.md) |
| Юуг өөрөө эзэмшсэн, юуг тусламжтай хийснээ ялгахад хэцүү | [Өөрийн нотолгоо, шинэ ажил, шалгалтын хязгаар](lessons/M12/M12-07.md) |

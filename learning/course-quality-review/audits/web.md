# 02 ба 03 тавиурын агуулгын чанарын аудит

Огноо: 2026-11-11. Төлөв: **28 курс/модулийн чиглүүлсэн аудит бэлэн;189 хичээлийн мөр бүрийн бүрэн уншлага дуусаагүй**. Энэ нь бүх код/техникийн тайлбарыг баталсан эцсийн чанарын сертификат биш. Яг ямар хүрээг харагдсан гэж тоолсныг `web.json → verificationScope.readCoverage`-д файл/мөрөөр өгсөн.

## 10 цагийн тухай нотолгооны дүгнэлт

**10цаг/долоо хоног агуулгыг хассан гэх нотолгоо олдоогүй.** `full-stack1/FULLSTACK_PLAN.md:65` нь хоцорвол сэдэв хасахын оронд хуваарь сунгана гэдэг;85–95 нь нэг нийт цагийг5/10/15цагийн хуваарьт хөрвүүлж, нэг нэгж=нэг суулт биш гэж заасан. `full-stack1/README.md:7–9`-ийн одоогийн тайлбараар72ID нь10цагийн хуваарь нэмэгдэхээс өмнө бэлтгэгдсэн. Энэ түүхийг git/анхны чатаар дахин батлаагүй учраас баримтын өөрийн тайлбарын хүрээнд дүгнэв.

326–488цагийн нийт баримжаа,72ID-ийн тогтвортой байдал,10цагийн долоо хоногийн боломж, суурь/лавлахын зориудын хүрээ нь дөрвөн өөр зүйл. Товч байдал дангаараа хасагдсан агуулга эсвэл цагийн шалтгааны нотолгоо биш.

## Нотлогдсон, хязгаартай нөхөх ажил

| Эрэмбэ | Модуль | Яг засах зүйл | Дуусах хил |
|---|---|---|---|
| P1 | WEB02 |204-г JSON parse хийхгүй; HTTP/body/abort алдааг ялгах |Нэг helper,5кейсийн хүснэгт,нэг fixture дасгал|
| P2 | WEB01 |Falsy зургаа/бусад бүгд truthy гэсэн буруу дүрэм |Одоогийн хэсэг/summary+4утгатай дасгал|
| P2 | WEB05 |Index stage=хурд,boolean index хэрэггүй гэсэн абсолют дүрэм |Selectivity-ийн нэг dataset,examined/returned хэмжилтийн нэг дасгал|
| P2 | WEB12 |Reconnect ба message recovery-ийн шалгах гүүр |3event timeline,2client нэг тасралт/replay дасгал|
| P2 | WEB13 |GraphQL operation/transport/cache-ийн андуурал |2тайлбар/summary,нэг transport хүснэгт|

Эдгээр нь мэдлэгийн тодорхой засвар/тайлбарын нөхөлт; шинэ framework, Redis кластер, бүхэл IAM эсвэл GraphQL subscription production service нэмэх санал биш. WEB08-д cancellation/204-ийн илүү зөв жишээ аль хэдийн байгаа тул WEB02-ийн засварыг тийш холбоно.

## Курс бүрийн шийдвэр

| ID | Курс/модуль | Олдвор | Эрэмбэ |
|---|---|---|---|
| 02:D00 | Өөрийн эхлэх түвшнийг тогтоох | deliberate_scope | P3 |
| 02:M01 | Вебийн сууриа шалгаж нөхөх | deliberate_scope | P3 |
| 02:M02 | JavaScript-ийг найдвартай хэрэглэх | no_time_cap_evidence | P3 |
| 02:M03 | Browser, DOM ба асинхрон хүсэлт | no_time_cap_evidence | P3 |
| 02:M04 | TypeScript ба ажиллах үеийн өгөгдлийн зааг | deliberate_scope | P3 |
| 02:M05 | React дэлгэц | deliberate_scope | P3 |
| 02:M06 | Node/Express API | deliberate_scope | P3 |
| 02:M07 | SQL, PostgreSQL ба өгөгдлийн найдвартай байдал | no_time_cap_evidence | P3 |
| 02:M08 | Frontend–API–DB холбоос | deliberate_scope | P3 |
| 02:M09 | Нэвтрэлт, эрх ба аюулгүй байдал | deliberate_scope | P3 |
| 02:M10 | Тест, хэмжилт ба CI | no_time_cap_evidence | P3 |
| 02:M11 | Нийтэд ажиллуулах ба арчлах | no_time_cap_evidence | P3 |
| 02:M12 | Бие даасан төгсгөлийн төсөл | deliberate_scope | P3 |
| 03:WEB00 | Орчин ба веб/HTML/CSS/a11y суурь | deliberate_scope | P3 |
| 03:WEB01 | JavaScript-ийн суурь | instructional_gap | P2 |
| 03:WEB02 | Асинхрон JavaScript ба fetch | instructional_gap | P1 |
| 03:WEB03 | Node.js, npm ба CLI | no_time_cap_evidence | P3 |
| 03:WEB04 | HTTP, REST ба Express | no_time_cap_evidence | P3 |
| 03:WEB05 | MongoDB ба өгөгдлийн загвар | instructional_gap | P2 |
| 03:WEB06 | SQL ба PostgreSQL | deliberate_scope | P3 |
| 03:WEB07 | Authentication ба аюулгүй байдал | deliberate_scope | P3 |
| 03:WEB08 | React frontend | no_time_cap_evidence | P3 |
| 03:WEB09 | TypeScript | no_time_cap_evidence | P3 |
| 03:WEB10 | Тест, DevOps ба deploy | no_time_cap_evidence | P3 |
| 03:WEB11 | Веб capstone лавлах | deliberate_scope | P3 |
| 03:WEB12 | WebSocket ба real-time лавлах | instructional_gap | P2 |
| 03:WEB13 | GraphQL лавлах | instructional_gap | P2 |
| 03:WEB14 | System design суурь лавлах | deliberate_scope | P3 |

### 02:D00 · Өөрийн эхлэх түвшнийг тогтоох

**Шийдвэр:** deliberate_scope;10цагийн шалтгаан: not_supported;P3.

Оношийн багц учраас шинэ онол/шийдэл нэмэхгүй. Form, цэвэр логик, immutable update, storage failure, Network, Git-ийн зургаан бодит ажилтай.

**Заах аргын шийдвэр:** Нэг удаад нэг ажлыг өгч, тусламжтай ба бие даасан оролдлогыг ялгах одоогийн аргыг хадгал.
- `full-stack1/course/lessons/D00.md:5` — 60–120 минут нь оношийн баримжаа; дууссан цагийг чадваргүй гэсэн шийдвэр болгохгүй. 9-р мөр нэг ажил→оролдлого→тайлбар→нотолгоо гэж заасан.
- `full-stack1/FULLSTACK_PLAN.md:65` — Цаг бол төлөвлөлтийн баримжаа; хоцорвол сэдэв хасахын оронд хуваарийг сунгана.

### 02:M01 · Вебийн сууриа шалгаж нөхөх

**Шийдвэр:** deliberate_scope;10цагийн шалтгаан: not_supported;P3.

D00-оор баталсан HTML/CSS-ийн нөхөлт; бүрэн visual design/animation курс болгохгүй. Жижиг responsive form-оос илүүг энэ модуль амлаагүй.

**Заах аргын шийдвэр:** HTML агуулга→CSS хайрцгийн тооцоо→DevTools оношлогоо→өөр panel-ийн бие даасан ажил гэсэн гүүрийг хадгал.
- `full-stack1/course/lessons/M01/M01-03.md:95` — 320/768/1280px, 200% zoom, урт нэр, focus, contrast-ийн бодит шалгууртай.
- `full-stack1/FULLSTACK_PLAN.md:65` — Цаг бол төлөвлөлтийн баримжаа; хоцорвол сэдэв хасахын оронд хуваарийг сунгана.

### 02:M02 · JavaScript-ийг найдвартай хэрэглэх

**Шийдвэр:** no_time_cap_evidence;10цагийн шалтгаан: not_supported;P3.

Coercion, closure/callback, reference, Map/Set/Big O, debugger, module, RED→GREEN бүгд бодит нэгжид бий. Full algorithms course нэмж хүрээ солих үндэсгүй.

**Заах аргын шийдвэр:** Нэг Task-ийн input→function→output, эх объект хэвээр эсэх, invalid input-ийн regression гэсэн аргыг хадгал.
- `full-stack1/course/lessons/M02/M02-05.md:9` — JSON текст, parse, зөв бүтэц/бизнес өгөгдөл гурвыг ялгасан; null/array/number зөв JSON байж болохыг тайлбарласан.
- `full-stack1/FULLSTACK_PLAN.md:65` — Цаг бол төлөвлөлтийн баримжаа; хоцорвол сэдэв хасахын оронд хуваарийг сунгана.

### 02:M03 · Browser, DOM ба асинхрон хүсэлт

**Шийдвэр:** no_time_cap_evidence;10цагийн шалтгаан: not_supported;P3.

WEB02-т илэрсэн fetch boundary-ийн дутуу тайлбар энэ цуглуулгад байгаа гэж дүгнэхгүй: M03-05 тэдгээрийг шууд хамруулсан.

**Заах аргын шийдвэр:** Model→DOM→event→storage→refresh холбоосыг мөрдөж, fake fixture ба өөрийн P1-ийг ялгах аргыг хадгал.
- `full-stack1/course/lessons/M03/M03-05.md:91` — Success/empty/loading/error, 404/500/network, буруу JSON/shape, old→new хайлт/cancel-ийг тус тус шалгах ажилтай.
- `full-stack1/FULLSTACK_PLAN.md:65` — Цаг бол төлөвлөлтийн баримжаа; хоцорвол сэдэв хасахын оронд хуваарийг сунгана.

### 02:M04 · TypeScript ба ажиллах үеийн өгөгдлийн зааг

**Шийдвэр:** deliberate_scope;10цагийн шалтгаан: not_supported;P3.

Strict type, discriminated union, unknown, runtime schema, build/typecheck/test, migration бүхий суурь хүрээ. Advanced conditional/mapped types нь одоогийн үр дүнд зайлшгүй биш.

**Заах аргын шийдвэр:** Нэг буруу JSON-оос type assertion яагаад хамгаалахгүйг харуулаад schema→success/error→дотоод төрөл гэсэн гүүрийг хадгал.
- `full-stack1/course/lessons/M04/M04-04.md:3` — Unknown/schema/safeParse/generic-ийг boundary input дээр тайлбарлах зорилготой; compile-time ба runtime-ийг салгасан.
- `full-stack1/FULLSTACK_PLAN.md:65` — Цаг бол төлөвлөлтийн баримжаа; хоцорвол сэдэв хасахын оронд хуваарийг сунгана.

### 02:M05 · React дэлгэц

**Шийдвэр:** deliberate_scope;10цагийн шалтгаан: not_supported;P3.

React + Vite + тусдаа API нь давхаргын заагийг сургах сонголт. SSR/framework/design-system-ийг заавал нэмэх шалтгаан олдоогүй.

**Заах аргын шийдвэр:** Нэг state-ийн хоёр эзэн→алдаатай summary→lifting/reducer, хуучин request→шинэ URL гэсэн тогтвортой жишээг хадгал.
- `full-stack1/course/lessons/M05/M05-05.md:3` — Render/event/effect, dependency/cleanup, request ordering нь prerequisite ба үр дүнд ил тод. M05-06 routing/focus, M05-07 behavior tests-тэй.
- `full-stack1/FULLSTACK_PLAN.md:65` — Цаг бол төлөвлөлтийн баримжаа; хоцорвол сэдэв хасахын оронд хуваарийг сунгана.

### 02:M06 · Node/Express API

**Шийдвэр:** deliberate_scope;10цагийн шалтгаан: not_supported;P3.

Бэлэн бүх CRUD шийдэл байхгүй нь агуулга тасарсан гэсэн нотолгоо биш. Method/status/input гэрээ, schema, rate/body limits, integration тестийн зам бий.

**Заах аргын шийдвэр:** Contract→нэг POST-ийн route/service/repository зам→PATCH/DELETE-ийн шинэ бие даасан ажил гэсэн дарааллыг хадгал.
- `full-stack1/course/lessons/M06/M06-03.md:21` — Worked slice нь GET/list/detail + POST; PATCH/DELETE нь суралцагчийн шинэ ажил гэдгийг ил тод ялгасан. 114–116-р мөрд contract ба negative cases өгсөн.
- `full-stack1/FULLSTACK_PLAN.md:65` — Цаг бол төлөвлөлтийн баримжаа; хоцорвол сэдэв хасахын оронд хуваарийг сунгана.

### 02:M07 · SQL, PostgreSQL ба өгөгдлийн найдвартай байдал

**Шийдвэр:** no_time_cap_evidence;10цагийн шалтгаан: not_supported;P3.

Хүлээгддэг concurrency, constraint, migration, parameterized query, index хэмжилтийг хассан нотолгоо алга. ORM-ийг заавал нэмэхгүй.

**Заах аргын шийдвэр:** Хоёр хүн/нэг суудлын interleaving→эвдэрсэн invariant→atomic update/lock→дахин шалгах аргыг хадгал.
- `full-stack1/course/lessons/M07/M07-05.md:3` — Atomic update, row lock, isolation retry-ийг transaction дангаараа overselling хаахгүй нөхцөлөөр заасан. M07-06 EXPLAIN/cursor, M07-07 pool/parameters/same-client transaction бий.
- `full-stack1/FULLSTACK_PLAN.md:65` — Цаг бол төлөвлөлтийн баримжаа; хоцорвол сэдэв хасахын оронд хуваарийг сунгана.

### 02:M08 · Frontend–API–DB холбоос

**Шийдвэр:** deliberate_scope;10цагийн шалтгаан: not_supported;P3.

Read-only worked demo-г өөрийн P2-ийн бүрэн CRUD гэж нэрлээгүй. Бие даасан checkpoint нь өөрийн бүх давхаргыг шаардана.

**Заах аргын шийдвэр:** Нэг request-ийн мөр ба нэг талбарын өөрчлөлтийг бүх давхаргад харуул; public/private env-ийн ялгааг хадгал.
- `full-stack1/course/lessons/M08/M08-04.md:3` — Шинэ priority талбарыг migration→API schema→form→test хүртэл мөрдөж, хуучин өгөгдөл/client-ийг бодох зорилготой.
- `full-stack1/FULLSTACK_PLAN.md:65` — Цаг бол төлөвлөлтийн баримжаа; хоцорвол сэдэв хасахын оронд хуваарийг сунгана.

### 02:M09 · Нэвтрэлт, эрх ба аюулгүй байдал

**Шийдвэр:** deliberate_scope;10цагийн шалтгаан: not_supported;P3.

Password change/revoke, idle/absolute expiry, owner permission, CSRF/XSS/SQLi, secret/dependency review нь бодит нэгжүүдэд бий. Mail recovery-ийн ажиллаагүй slice-ийг бүрэн мэт болгохгүй; шинэ MFA/OIDC stack шаардахгүй.

**Заах аргын шийдвэр:** A ба B-ийн нэг өгөгдлийн request→session identity→owner query→хуучин cookie replay гэсэн нотолгооны гүүрийг хадгал.
- `full-stack1/course/lessons/M09/M09-07.md:44` — Reset/mail endpoint байхгүйг ил тод тэмдэглээд token hash/expiry/one-time/atomic consumption/session revoke-ийн загварыг өгсөн.
- `full-stack1/FULLSTACK_PLAN.md:65` — Цаг бол төлөвлөлтийн баримжаа; хоцорвол сэдэв хасахын оронд хуваарийг сунгана.

### 02:M10 · Тест, хэмжилт ба CI

**Шийдвэр:** no_time_cap_evidence;10цагийн шалтгаан: not_supported;P3.

Unit, component, жинхэнэ DB integration, browser E2E, risk mapping, a11y/performance, CI бүгд тусдаа нэгжтэй. 80%-ийг зайлшгүй permission case-ийн оронд тавиагүй.

**Заах аргын шийдвэр:** Requirement→эрсдэл→ямар тест→юуг батлаагүй гэсэн тайлбарыг хадгал; тест ногоон гэдгийг суралцагчийн эзэмшил болгохгүй.
- `full-stack1/course/lessons/M10/CHECKPOINT.md:37` — Coverage-ийн хүрээг тусад нь шаардаж, test/security/measurement/CI-ийн нотолгоог ялгана.
- `full-stack1/FULLSTACK_PLAN.md:65` — Цаг бол төлөвлөлтийн баримжаа; хоцорвол сэдэв хасахын оронд хуваарийг сунгана.

### 02:M11 · Нийтэд ажиллуулах ба арчлах

**Шийдвэр:** no_time_cap_evidence;10цагийн шалтгаан: not_supported;P3.

Same-origin TLS/proxy, persistent DB, readiness/log/shutdown, restore/rollback, live smoke/runbook гэсэн хүрээ бий. Live service шалгаагүй нь хичээлийн агуулга тасарсан гэсэн нотолгоо биш.

**Заах аргын шийдвэр:** Local TLS demo→өөрийн HTTPS URL дээрх auth smoke гэсэн хоёр заагийг хадгал. Backup файлын оршин байдал→сэргэсэн өгөгдлийн нотолгоо гэсэн аргыг хадгал.
- `full-stack1/course/lessons/M11/M11-04.md:3` — Тусдаа DB-д dump сэргээж data/constraint/sequence шалгах, код rollback ба DB recovery ялгах үр дүнтэй.
- `full-stack1/FULLSTACK_PLAN.md:65` — Цаг бол төлөвлөлтийн баримжаа; хоцорвол сэдэв хасахын оронд хуваарийг сунгана.

### 02:M12 · Бие даасан төгсгөлийн төсөл

**Шийдвэр:** deliberate_scope;10цагийн шалтгаан: not_supported;P3.

Бүтэн бэлэн төслийн шийдэл дутуу нь дутагдал биш: шинэ requirement, concurrency, permission, release/restore, хамгаалалт, delayed retention-ийг бие даан нотлох төсөл.

**Заах аргын шийдвэр:** Бизнес дүрмийг эхлээд өгүүлбэр/жижиг өгөгдлөөр байгуулаад, хоёр хүсэлтийн дараалал, тест, тайлбараар батлуулах аргыг хадгал.
- `full-stack1/course/lessons/M12/M12-04.md:7` — Capacity2/active1 дээр A,B зэрэг бүртгүүлэхэд invariant хэрхэн эвдэрч болохыг бодит өгөгдлөөр эхлүүлсэн.
- `full-stack1/FULLSTACK_PLAN.md:65` — Цаг бол төлөвлөлтийн баримжаа; хоцорвол сэдэв хасахын оронд хуваарийг сунгана.

### 03:WEB00 · Орчин ба веб/HTML/CSS/a11y суурь

**Шийдвэр:** deliberate_scope;10цагийн шалтгаан: not_supported;P3.

Энэ модуль суурь нөхөх зориулалттай. Бүрэн visual design, animation, responsive image pipeline, design system-ийг бүгдийг энд шахахгүй.

**Заах аргын шийдвэр:** Нэг semantic page дээр label→form→layout→keyboard гэсэн гүүрийг хадгал. Хэтрүүлсэн уриаг суралцагчийн бодит үр дүн гэж хэрэглэхгүй.
- `full-stack/00-setup-foundations/06-html-css-accessibility.md:293` — Browser, responsive layout, keyboard, focus, browser validation шалгах дараалалтай.
- `full-stack/README.md:29` — Вебийн HTML/CSS/a11y суурь хүрээг бүрэн visual design курсээс ялгасан; тавиур03 нь одоогийн C/A замд бүхэлдээ нэмэгдэхгүй.

### 03:WEB01 · JavaScript-ийн суурь

**Шийдвэр:** instructional_gap;10цагийн шалтгаан: not_supported;P2.

Суурийн хүрээг нэмэхээс илүү нэг ташаа ерөнхийллийг засах шаардлагатай.

**Заах аргын шийдвэр:** 0, 0n, хоосон string, хоосон array гэсэн тодорхой утгыг Boolean болгон харьцуулаад дүрмийг хэл; legacy browser exception-ийг жижиг тэмдэглэлд хязгаарла.
- `full-stack/01-javascript-core/02-operators-control-flow.md:79` — Falsy нь зөвхөн зургаа, бусад бүх утга truthy гэж79–90-р мөрд бүрэн жагсаалт мэт бичсэн.
- `full-stack/README.md:29` — Вебийн HTML/CSS/a11y суурь хүрээг бүрэн visual design курсээс ялгасан; тавиур03 нь одоогийн C/A замд бүхэлдээ нэмэгдэхгүй.
- **Дутуу/буруу гүүр:** 0n (мөн -0, browser legacy document.all)-ийг орхисон хэрнээ бусад бүх утга truthy гэсэн дүгнэлт нь буруу.

**Нөхөх сэдэв:** Truthy/falsy-ийн зөв хүрээ. **Үр дүн:** Boolean(0n), Boolean([]), Boolean("")-ийн ялгааг зөв тааж тайлбарлах. **Хязгаар:** Одоогийн79–99 ба summary238-р мөрийг засаж, 4 утгатай нэг таамаглах дасгал нэм; шинэ BigInt курс нэмэхгүй.
- Эх: [Complete list of falsy values](https://developer.mozilla.org/en-US/docs/Glossary/Falsy) — 2026-11-11-нд нээв; энэ audit-д жишээг ажиллуулаагүй.

### 03:WEB02 · Асинхрон JavaScript ба fetch

**Шийдвэр:** instructional_gap;10цагийн шалтгаан: not_supported;P1.

Зургаан хичээлийн суурийг дахин бичихгүй. HTTP response/body/request cancellation гэсэн гурван заагийг тухайн fetch нэгжид нөхнө.

**Заах аргын шийдвэр:** Ижил fixture-ээс200 JSON,204 body-гүй,200 malformed JSON,404,abort гэсэн төлөв харуулаад аль алхам амжилттай/унаж байгааг мөрдүүл.
- `full-stack/02-async-javascript/06-fetch-api.md:167` — Дахин ашиглах apiRequest нь бүх OK хариунд response.json() дуудна. 68-р мөр reject-ийг зөвхөн сүлжээ тасрахтай холбосон.
- `full-stack/README.md:29` — Вебийн HTML/CSS/a11y суурь хүрээг бүрэн visual design курсээс ялгасан; тавиур03 нь одоогийн C/A замд бүхэлдээ нэмэгдэхгүй.
- **Дутуу/буруу гүүр:** 204 амжилттай body-гүй хариуг JSON parse хийх нь алдаа үүсгэнэ; амжилттай DELETE-г хэрэглэгч алдаа гэж ойлгож болно.
- **Дутуу/буруу гүүр:** AbortController/AbortError ба буруу scheme зэрэг reject нөхцөлийг тайлбарлаагүй. JSON parse failure-г HTTP failure-тай ялгах богино гүүр дутуу.

**Нөхөх сэдэв:** HTTP status, body, parse, cancellation-ийг ялгах. **Үр дүн:** 204 дээр body parse хийхгүй;404/abort/malformed JSON-ийн аль алхамд алдаа үүссэнийг ялгах; intentional cancel-ийг UI failure гэж харуулахгүй. **Хязгаар:** 06-fetch-api-ийн helper ба тайлбарыг зас; 5 мөртэй case table, нэг локал/зохиомол Response дасгал нэм. React дахь cancellation-ийг WEB08 руу холбож, шинээр давхар hook курс нэмэхгүй.
- Эх: [Canceling a request; Checking response status](https://developer.mozilla.org/en-US/docs/Web/API/Fetch_API/Using_Fetch) — 2026-11-11-нд нээв; энэ audit-д жишээг ажиллуулаагүй.
- Эх: [204 No Content](https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Status/204) — 2026-11-11-нд нээв; энэ audit-д жишээг ажиллуулаагүй.
- Эх: [Exceptions](https://developer.mozilla.org/en-US/docs/Web/API/Response/json) — 2026-11-11-нд нээв; энэ audit-д жишээг ажиллуулаагүй.

### 03:WEB03 · Node.js, npm ба CLI

**Шийдвэр:** no_time_cap_evidence;10цагийн шалтгаан: not_supported;P3.

ESM/CommonJS, package/lockfile, core modules, async/streams, CLI гэсэн бүрэн суурь урсгалтай. Concurrent multi-process storage нь энэ single-user CLI-ийн амласан үр дүн биш.

**Заах аргын шийдвэр:** Командын argv→parse→load→өөрчлөлт→save→error гэсэн жижиг урсгалыг хадгал; JSON corruption ба файл байхгүйг ялгана.
- `full-stack/03-nodejs-npm/06-build-a-cli.md:114` — ENOENT үед л хоосноос эхлэх; эвдэрсэн JSON/permission-ийг[] болгож өгөгдөл дарахгүй гэж заасан.
- `full-stack/README.md:29` — Вебийн HTML/CSS/a11y суурь хүрээг бүрэн visual design курсээс ялгасан; тавиур03 нь одоогийн C/A замд бүхэлдээ нэмэгдэхгүй.

### 03:WEB04 · HTTP, REST ба Express

**Шийдвэр:** no_time_cap_evidence;10цагийн шалтгаан: not_supported;P3.

Request/response, methods/status, CRUD, validation, middleware, async error, structure, pagination/security/documentation нь тусдаа9 нэгжтэй. Express-ийг Python үндсэн замд нэмэхгүй.

**Заах аргын шийдвэр:** Нэг request-ийн raw HTTP→route→middleware→service→response замыг хадгал; буруу JSON/params/query-г acceptance case-тай холбоно.
- `full-stack/04-http-rest-express/09-rest-best-practices.md:3` — Энэ нэгж API-ийн суурь дадал; дангаараа production readiness батлахгүй гэж хүрээг ил тэмдэглэсэн.
- `full-stack/README.md:29` — Вебийн HTML/CSS/a11y суурь хүрээг бүрэн visual design курсээс ялгасан; тавиур03 нь одоогийн C/A замд бүхэлдээ нэмэгдэхгүй.

### 03:WEB05 · MongoDB ба өгөгдлийн загвар

**Шийдвэр:** instructional_gap;10цагийн шалтгаан: not_supported;P2.

MongoDB тусгай лавлахын индексийн ойлголтыг хэмжилтийн нөхцөлтэй болгоно. MongoDB-г үндсэн PostgreSQL замд нэмэхгүй.

**Заах аргын шийдвэр:** Хоёр утгатай боловч99:1 тархсан өгөгдөл дээр цөөн/олон мөр сонгох query-г харьцуул; query plan нэрийг бодит examined/returned counts-той холбож тайлбарла.
- `full-stack/05-databases-mongodb/07-indexing-performance.md:106` — COLLSCAN=удаан, IXSCAN=хурдан гэж шууд ангилсан;78–80,133,145-р мөр boolean/цөөн утгатай талбарыг index хийхгүй гэсэн нэг талын дүрэмтэй.
- `full-stack/README.md:29` — Вебийн HTML/CSS/a11y суурь хүрээг бүрэн visual design курсээс ялгасан; тавиур03 нь одоогийн C/A замд бүхэлдээ нэмэгдэхгүй.
- **Дутуу/буруу гүүр:** Low cardinality ба query selectivity-ийг адилтгасан; цөөн утгатай талбарт index хэрэггүй гэсэн абсолют дүрэм буруу.
- **Дутуу/буруу гүүр:** Index байвал шууд/үргэлж хурдан,1саяд~20 алхам гэсэн зураг нь нөхцөл/хэмжилтийн нотолгоогүй; explain дээрх stage нэрийг performance-ийн хангалттай нотолгоо мэт хэрэглэсэн.

**Нөхөх сэдэв:** Selectivity ба EXPLAIN-ийн бодит хэмжилт. **Үр дүн:** nReturned,totalDocsExamined,totalKeysExamined ба ижил query-ийн үр дүнг харьцуулж index-ийн ашиг/зардлыг нөхцөлтэй тайлбарлах. **Хязгаар:** 07-indexing-performance-ийн нэг буруу дүрэм/зураг/summary-г зас; хазайлттай boolean эсвэл status dataset-ийн нэг before/after дасгал, бага dataset-д хэмжилтийн хязгаарын нэг тэмдэглэл нэм.
- Эх: [Selectivity with Many Common Values](https://www.mongodb.com/docs/manual/tutorial/create-queries-that-ensure-selectivity/) — 2026-11-11-нд нээв; энэ audit-д жишээг ажиллуулаагүй.
- Эх: [Query with No Index; Query with Index](https://www.mongodb.com/docs/manual/tutorial/analyze-query-plan/) — 2026-11-11-нд нээв; энэ audit-д жишээг ажиллуулаагүй.

### 03:WEB06 · SQL ба PostgreSQL

**Шийдвэр:** deliberate_scope;10цагийн шалтгаан: not_supported;P3.

Concurrency аль хэдийн нэмэгдсэн; дутуу гэж давхар хичээл үүсгэхгүй. Prisma нь Node лавлахын сонголт; pg/Python үндсэн замыг орлуулахгүй.

**Заах аргын шийдвэр:** Дансны өмнөх/дараах мөр→lock→row count→commit/rollback гэсэн тайлбарыг хадгал. Нөхцөлтэй isolation-ийг ACID-ийн ганц нэрээр орлуулахгүй.
- `full-stack/06-sql-postgresql/06-advanced-queries.md:147` — Transaction жишээ нь данс/үлдэгдэл/зэрэг request/client retry-г бодож FOR UPDATE, conditional debit, idempotency key ашигласан.
- `full-stack/README.md:29` — Вебийн HTML/CSS/a11y суурь хүрээг бүрэн visual design курсээс ялгасан; тавиур03 нь одоогийн C/A замд бүхэлдээ нэмэгдэхгүй.

### 03:WEB07 · Authentication ба аюулгүй байдал

**Шийдвэр:** deliberate_scope;10цагийн шалтгаан: not_supported;P3.

JWT/cookie/Origin/CSRF, server-side user lookup, password hashing, owner/role, secrets ба negative cases нь хүрээндээ бий. Full IAM/OAuth/MFA/recovery систем болгохгүй.

**Заах аргын шийдвэр:** Нэг login request→Set-Cookie→дараагийн request→DB user/owner→expiry/logout гэсэн бодит мөчлөгөөр заа; JWT-г бүх аппын заавал сонголт гэж уриалахгүй.
- `full-stack/07-auth-security/03-jwt.md:167` — Refresh rotation-ийн шаардлагыг дурдсан ч сургалтын эхний slice15минут cookie access token, дуусвал дахин login гэдгийг ил тод хэлсэн.
- `full-stack/README.md:29` — Вебийн HTML/CSS/a11y суурь хүрээг бүрэн visual design курсээс ялгасан; тавиур03 нь одоогийн C/A замд бүхэлдээ нэмэгдэхгүй.

### 03:WEB08 · React frontend

**Шийдвэр:** no_time_cap_evidence;10цагийн шалтгаан: not_supported;P3.

WEB02-ийн boundary repair нь WEB08-д огт байхгүй гэсэн үг биш. Effects, form/a11y, routing, custom hook/state management, API/auth integration тусдаа бий.

**Заах аргын шийдвэр:** Гаднын холболт хэрэгтэй эсэх→event/effect→cleanup→хуучин хариу гэсэн механизмыг харуул; dependency list-ийг дурын scheduling knob гэж тайлбарлахгүй.
- `full-stack/08-react-frontend/05-fetching-data.md:31` — AbortController cleanup, status/error/loading, credentialed cookie ба accessible submit алдааны жишээтэй.09-connect89–91 нь204-г тусад нь зөв уншина.
- `full-stack/README.md:29` — Вебийн HTML/CSS/a11y суурь хүрээг бүрэн visual design курсээс ялгасан; тавиур03 нь одоогийн C/A замд бүхэлдээ нэмэгдэхгүй.

### 03:WEB09 · TypeScript

**Шийдвэр:** no_time_cap_evidence;10цагийн шалтгаан: not_supported;P3.

Generics, union/intersection, Express/React typed boundary, gradual migration гэсэн лавлахын суурьтай. Advanced type gymnastics нь шаардсан outcome биш.

**Заах аргын шийдвэр:** Буруу нэртэй талбар→type error, гаднын JSON→unknown/schema гэсэн хоёр өөр алдааг нэг объект дээр ялга.
- `full-stack/09-typescript/07-migrate-js-to-ts.md:71` — Boundary-г unknown-оос нарийсгах тусгай хэсэгтэй; gradual migration, strict, JS/TS/runtime-ийн ялгаа тусдаа бий.
- `full-stack/README.md:29` — Вебийн HTML/CSS/a11y суурь хүрээг бүрэн visual design курсээс ялгасан; тавиур03 нь одоогийн C/A замд бүхэлдээ нэмэгдэхгүй.

### 03:WEB10 · Тест, DevOps ба deploy

**Шийдвэр:** no_time_cap_evidence;10цагийн шалтгаан: not_supported;P3.

11 нэгжид unit/integration/E2E, config, CI, Docker, observability/shutdown/restore бүгд бий. Үүнийг хэт товч гурван bullet курс гэж үзэх үндэсгүй.

**Заах аргын шийдвэр:** Test boundary→үлдсэн эрсдэл, local build→liveCI→deployed smoke гэсэн өөр нотолгоог ялгаж заа. Runtime шалгаагүйг амжилт гэж бүртгэхгүй.
- `full-stack/10-testing-devops-deploy/10-playwright-e2e.md:483` — Capstone-ийн E2E minimum; тусдаа per-run DB/seed, auth state, negative flow, flake/trace гэсэн хэсгүүдтэй.
- `full-stack/README.md:29` — Вебийн HTML/CSS/a11y суурь хүрээг бүрэн visual design курсээс ялгасан; тавиур03 нь одоогийн C/A замд бүхэлдээ нэмэгдэхгүй.

### 03:WEB11 · Веб capstone лавлах

**Шийдвэр:** deliberate_scope;10цагийн шалтгаан: not_supported;P3.

Guided build ба бие даасан чадварын gate ялгаатай. Өмнөх auth/data/test материалыг холбосон capstone тул бүрэн шинэ framework нэмэхгүй.

**Заах аргын шийдвэр:** Worked TaskManager-ийг өөрийн өөр domain/requirement-д шилжүүлж gate-ээр шалгах одоогийн арга хэрэгтэй; зөвхөн хуулсан demo-г бие даасан гэж тооцохгүй.
- `full-stack/11-capstone-project/08-next-steps.md:138` — Эцсийн ажил нь typecheck/lint/build/unit/integration/E2E/80%/security/a11y/deploy нотолгоог README-д холбохыг шаарддаг.
- `full-stack/README.md:29` — Вебийн HTML/CSS/a11y суурь хүрээг бүрэн visual design курсээс ялгасан; тавиур03 нь одоогийн C/A замд бүхэлдээ нэмэгдэхгүй.

### 03:WEB12 · WebSocket ба real-time лавлах

**Шийдвэр:** instructional_gap;10цагийн шалтгаан: not_supported;P2.

Delivery-ийн тайлбар бий; асуудал нь үүнийг шалгагдах жижиг үр дүнтэй холбох гүүр. Redis/бүрэн distributed chat нэмж шаардахгүй.

**Заах аргын шийдвэр:** Хоёр client-ийн messageID1/2/3, нэг client offline гэсэн жижиг timeline-оос эхэл; connected ба history бүрэн байхыг тусад нь ажиглуул.
- `full-stack/12-websockets-realtime/08-scaling-production.md:48` — Reconnect үед event алдагдах/давхардахыг зөв дурдсан;209–214 дасгал нь restart/rejoin/rate/validation/adapter дээр төвлөрсөн.
- `full-stack/README.md:29` — Вебийн HTML/CSS/a11y суурь хүрээг бүрэн visual design курсээс ялгасан; тавиур03 нь одоогийн C/A замд бүхэлдээ нэмэгдэхгүй.
- **Дутуу/буруу гүүр:** Reconnect successful гэдгийг бүх мессеж хүрсэн гэсэн баталгаа биш гэж бичсэн боловч тасарсан завсрын message, давхар replay-ийн хүлээгдэх үр дүнтэй жижиг дасгал дутуу.

**Нөхөх сэдэв:** Reconnect дараах missing/duplicate event-ийн нотолгоо. **Үр дүн:** ClientB тасарсан үеийн мессежийг cursor/history-оор нөхөхөд нэг messageID нэг л харагдахыг тайлбарлаж/шалгах; reconnect дангаараа recovery бишийг нотлох. **Хязгаар:** 08-scaling-production-д гурван event-ийн timeline, нэг хоёр-client дасгалын acceptance table нэм; optional Redis лаборатори шаардахгүй, local single-instance fixture хангалттай.
- Эх: [At most once; From server to client](https://socket.io/docs/v4/delivery-guarantees/) — 2026-11-11-нд нээв; энэ audit-д жишээг ажиллуулаагүй.

### 03:WEB13 · GraphQL лавлах

**Шийдвэр:** instructional_gap;10цагийн шалтгаан: not_supported;P2.

GraphQL-ийн нэмэлт лавлах хүрээг хадгал. Хоёр ташаа ерөнхийллийг засах нь хангалттай; subscription server implementation эсвэл federation курс заавал нэмэхгүй.

**Заах аргын шийдвэр:** Нэг query operation, нэг subscription operation, тэднийг тээвэрлэх HTTP/WS/SSE гэсэн өөр давхаргыг жижиг хүснэгтээр ялга.
- `full-stack/13-graphql/06-advanced-graphql.md:16` — Subscriptions-ийг WebSocket дээр суурилдаг гэж ерөнхийлсөн;150-р мөр GraphQL нэг endpoint/POST тул HTTP cache хэцүү гэж тайлбарласан.
- `full-stack/README.md:29` — Вебийн HTML/CSS/a11y суурь хүрээг бүрэн visual design курсээс ялгасан; тавиур03 нь одоогийн C/A замд бүхэлдээ нэмэгдэхгүй.
- **Дутуу/буруу гүүр:** GraphQL хэл/operation ба сонгосон transport-ийг адилтгасан; subscription-д WS заавал гэсэн ойлголт төрүүлнэ.
- **Дутуу/буруу гүүр:** HTTP GET query/persisted document + CDN cache боломжийг үгүй мэт харагдуулах POST-only тайлбар байна.

**Нөхөх сэдэв:** Operation, transport ба cache-ийн хил. **Үр дүн:** Query-г HTTP GET/POST-оор хүргэж болох; mutation-г GET хийхгүй; subscription transport-agnostic бөгөөд WS/SSE сонголттойг тайлбарлах. **Хязгаар:** 16,150,191-р мөрийн тайлбар ба summary-г зас;2operation×transport-ийн нэг хүснэгт, нэг шийдвэрийн асуулт нэм. Full transport implementation хийхгүй.
- Эх: [Subscribing to updates: transport protocols](https://graphql.org/learn/subscriptions/) — 2026-11-11-нд нээв; энэ audit-д жишээг ажиллуулаагүй.
- Эх: [Methods; Choosing an HTTP method](https://graphql.org/learn/serving-over-http/) — 2026-11-11-нд нээв; энэ audit-д жишээг ажиллуулаагүй.

### 03:WEB14 · System design суурь лавлах

**Шийдвэр:** deliberate_scope;10цагийн шалтгаан: not_supported;P3.

Cache, replication/sharding/CAP, queues/outbox, modular monolith/microservices, case studies нь суурь design лавлах. Full distributed-systems theory/production load lab-ийг нэг курс мэт шаардахгүй.

**Заах аргын шийдвэр:** Нэг шаардлага/ачааллын таамаг→dataflow→доголдлын хувилбар→trade-off→ямар хэмжилт хэрэгтэй гэсэн одоогийн аргыг хадгал. Тоон жишээг бодит хэмжилт гэж нэрлэхгүй.
- `full-stack/14-system-design/05-async-queues.md:194` — At-most/at-least/exactly-once хүрээ, idempotency/dedupe, durable commit дараах ack, retry/DLQ/backpressure-г тусад нь тайлбарласан.
- `full-stack/README.md:29` — Вебийн HTML/CSS/a11y суурь хүрээг бүрэн visual design курсээс ялгасан; тавиур03 нь одоогийн C/A замд бүхэлдээ нэмэгдэхгүй.

## Баталсан ба батлаагүй хүрээ

- 189хичээлийн файл ба12checkpoint-ийн бүтэц/эхлэлд хүрсэн; бүх мөрийг эхнээс төгсгөл хүртэл агуулгаар нь уншсан гэж мэдэгдээгүй. readCoverage дахь minimumObservedRanges нь баталгаатай хамгийн бага харагдсан хүрээ; notSystematicallyReviewedRanges нь цааш мөр бүрээр шалгах үлдсэн хүрээ (зарим нэмэлт харсан мөрийг ч болгоомжлон багтаасан).
- Нийлмэл анхны tool output хэд хэдэн удаа тасарсан. Тасарсан гаралтыг бүтэн уншсанд тооцоогүй; алдагдсан file structure/opening-уудыг жижиг багцаар дахин харсан.
- Тиймээс gaps=[]/noChangeRationale нь шалгасан хүрээнд шаардлагатай нэмэлт нотлогдоогүй гэсэн утгатай; бүх хичээл алдаагүй гэсэн сертификат биш.
- 73+116lesson-ийн бүх code fence, linked executable source/example/test файлыг уншиж/ажиллуулаагүй; install/runtime/browser/live deploy/learner mastery QA хийгээгүй.
- 15module README ба төлөвлөгөө/guide-ийг зорилго, хүрээ, clock/competence policy дээр чиглүүлж уншсан; эх хичээлийн код бүрийн version нийцлийг одоогийн library API-гаар дахин баталгаажуулаагүй.
- Шинэ хичээл, master plan/catalog/progress/config-д өөрчлөлт хийгээгүй. Express/Mongo/GraphQL-ийг үндсэн Python→PostgreSQL→FastAPI замд нэмэх санал гаргаагүй.

`web.json` нь28review record,189lesson+12checkpoint-ийн файлын жагсаалт, хамгийн бага ажигласан мөрүүд ба системтэйгээр бүрэн уншаагүй үлдсэн мөрийн хүрээг агуулна. Бэлэн материал, runtime verification, суралцагчийн эзэмшил гэсэн гурван нотолгоог адилтгаагүй.

# Агуулгад тулгуурласан нөхөх төлөвлөгөө

2026-11-12 · [Аудит](AUDIT.md) · [Чанарын дүрэм](CONTENT_FIRST_POLICY.md) · [Гүйцэтгэл](BACKLOG.md)

## Хүрээ ба заах дараалал

Энэ төлөвлөгөө нь нотлогдсон 20 курс/модулийн өөрчлөлтийг хамарна. Анхны ID, prerequisite, зөв агуулгыг хадгална. Шинэ нэмэлтийг тухайн модулийн үндсэн тайлбарын дараа, түүний checkpoint-ийг хамгаалахаас өмнө үзнэ; C07 нөхөлт зөвхөн оношлогоогоор шаардлагатай үед орно. Cloud-ийн нэмэлт лаборатори өмнөх суурь нэгжүүдийн ойлголтыг ажиллагаа ба нотолгоонд холбоно.

Нийт цаг, суулт, үгийн тоонд тааз тогтоохгүй. Бодит объект → оролт/үйлдэл/гаралт → учир → нэр томьёо/код → багшийн өөр жишээ → тусламжтай ажил → шийдээгүй шинэ кейс → тайлбар ба шалгалт гэсэн дарааллаар бэлтгэнэ. Нэг суулт нэг жижиг нотолгоотой байна; ойлголт тогтоогүй бол нөхөж үргэлжлүүлнэ.

Одоогийн курсийн суурь, хэрэглээний түвшнийг бүхэл мэргэжлийн хөтөлбөр болгохгүй. 34 шинэ төлөвлөгөөний бүтэн хичээл бичих нь энэ нөхөх ажлын шаардлага биш.

## 01:C06 · Өгөгдөл шинжлэх, статистик

**Орох нөхцөл:** C06-01–03; Python CSV, missing утга, агрегат ба графикийн асуулт.

**Материал:** C06-04. Тухайн module-ийн CHECKPOINT/SESSIONS болон ажиллах жишээтэй хамт нэмнэ.


**Хүснэгтээс хоёр тайлбартай график файл гаргах**


- Нэг aggregate хүснэгтийн мөр/багана→Figure/Axes объект; bar ба histogram эсвэл time-series line-ийн сонголт.

- Нэр/нэгж/n/missing тайлбар, legend, zero baseline ба category/time ялгаа.

- Нэг plotting хэрэгслээр savefig, PNG/SVG/PDF-ийн сонголт, Монгол фонт/overflow-ийг нүдээр шалгах.

- Өөр өгөгдлийн guided export→өөрийн шийдээгүй хоёр график; source/script/output-ийн дахин гаргах холбоо.


**Төгсөх чадвар:** Хоёр зөв нэр/нэгжтэй графикийг эх өгөгдлөөс script-ээр дахин гаргаж, дүрслэл/агрегацийн шийдвэрээ тайлбарлах.


**Дуусах нотолгоо:** бүтэн тайлбар, ажилласан өөр жишээ, шийдээгүй шилжүүлэх ажил, эхийн яг хэсэг/огноо, тохирох static/тооцоо/runtime шалгалт, хөндлөн review; SESSIONS/checkpoint/индекс/каталог ба бэлтгэлийн бүртгэл таарсан байна. Үндсэн learner PROGRESS ба хувийн READING-ийг өөрчлөхгүй. Ажиллуулаагүй VM/K8s/Docker/Linux/cloud/hosted CI-г амжилттай гэж бичихгүй.

## 01:C07 · Вебийн нөхөлт, JavaScript/TypeScript

**Орох нөхцөл:** C00/C07 оношлогоогоор батлагдаагүй HTML/CSS/JS чадварыг эхлээд ялгана. Батлагдсан суурийг алгасна.

**Материал:** C07-04 (нөхцөлт). Тухайн module-ийн CHECKPOINT/SESSIONS болон ажиллах жишээтэй хамт нэмнэ.


**Батлагдаагүй вебийн суурийг нөхөх салаа**


- Тусдаа богино HTML semantic structure/links/forms шалгалт; CSS selector→declaration→cascade/inheritance→box model гэсэн харагдах before/after.

- Нэг form/layout дээр normal flow, flex/grid-ээс зорилгод хэрэгтэй нэг арга, relative sizing/overflow/responsive/focus/DevTools.

- JS value/function/callback/arrow/object/array/copy/module-ийг нэг DOM event дээр мөрдөх; Promise→await→error гэсэн дараалал.

- Чадвар тус бүрийг existing full-stack1/MDN-ийн яг хэсэгт map хийж дахин бүхэл хуучин курс шаардахгүй; эзэмшсэн чадварыг алгасах нотолгоо.


**Төгсөх чадвар:** Өөрийн шинэ form/layout/fetch-ийг snippet-ийн ойлгоогүй мөргүйгээр бүтээх; баталсан суурийг давтаж ачаалахгүй.


**Дуусах нотолгоо:** бүтэн тайлбар, ажилласан өөр жишээ, шийдээгүй шилжүүлэх ажил, эхийн яг хэсэг/огноо, тохирох static/тооцоо/runtime шалгалт, хөндлөн review; SESSIONS/checkpoint/индекс/каталог ба бэлтгэлийн бүртгэл таарсан байна. Үндсэн learner PROGRESS ба хувийн READING-ийг өөрчлөхгүй. Ажиллуулаагүй VM/K8s/Docker/Linux/cloud/hosted CI-г амжилттай гэж бичихгүй.

## 01:C08 · Python API ба PostgreSQL

**Орох нөхцөл:** C05 transaction/SQL, C08-01–03 API/token-ийн суурь. C10 нь дараагийн гүнзгийрүүлэх лавлах болохоос урьдчилан дуусгах нөхцөл биш.

**Материал:** C08-04. Тухайн module-ийн CHECKPOINT/SESSIONS болон ажиллах жишээтэй хамт нэмнэ.


**Хоёр зохиомол password account-ийн нэвтрэлтээс DB session хүртэл**


- Account fixture/schema ба Argon2 verify; password/username шалгах boundary, generic error ба secret-free startup.

- Login attempt counter/window/backoff-ийн нэг bounded бодлого, account/IP ялгаа, denial-of-service tradeoff ба clock-оор шалгах кейс.

- JWT issuance→current_user→owner query→durable revoked jti/expiry cleanup; restart дараах revoke кейс.

- C10 secure_api ба bridge_demo-г дахин бичихгүйгээр ялгааг мөрдөх guided trace; W3-оос өөр domain-ийн жижиг login жишээ, шийдээгүй transfer.


**Төгсөх чадвар:** Login/expiry/logout/replay/restart/throttle ба хоёр хэрэглэгчийн deny тестийг өөрийн W3-д учиртай холбох.


**Дуусах нотолгоо:** бүтэн тайлбар, ажилласан өөр жишээ, шийдээгүй шилжүүлэх ажил, эхийн яг хэсэг/огноо, тохирох static/тооцоо/runtime шалгалт, хөндлөн review; SESSIONS/checkpoint/индекс/каталог ба бэлтгэлийн бүртгэл таарсан байна. Үндсэн learner PROGRESS ба хувийн READING-ийг өөрчлөхгүй. Ажиллуулаагүй VM/K8s/Docker/Linux/cloud/hosted CI-г амжилттай гэж бичихгүй.

## 01:C09 · React ба системийн холбоо

**Орох нөхцөл:** C07 JS/runtime validation, C09 state/effect, C08-03/04 server permission. C10 нь дараагийн гүнзгийрүүлэх лавлах; урьдчилан дуусгах gate биш.

**Материал:** C09-04. Тухайн module-ийн CHECKPOINT/SESSIONS болон ажиллах жишээтэй хамт нэмнэ.


**URL ба хэрэглэгчийн төлөвтэй list/detail урсгал**


- Нэг maintained routing арга сонгож path/query parameter→parse→load→404/401/error→UI-г мөрдөх; framework-үүдийг давхар шаардахгүй.

- Back/forward/direct URL/refresh ба route source-of-truth; filter state-ийг URL-тай холбох.

- User өөрчлөгдөхөд old data/cache/late response арилгах ба login/logout boundary; server permission-ийг client guard-аар орлуулахгүй.

- Guided small two-route жишээ→өөрийн W3 шийдээгүй route; component ба real-server tests-ийн ялгаа.


**Төгсөх чадвар:** Deep link ба хэрэглэгч солиход зөв UI state, data leakage-гүй route урсгал.


**Дуусах нотолгоо:** бүтэн тайлбар, ажилласан өөр жишээ, шийдээгүй шилжүүлэх ажил, эхийн яг хэсэг/огноо, тохирох static/тооцоо/runtime шалгалт, хөндлөн review; SESSIONS/checkpoint/индекс/каталог ба бэлтгэлийн бүртгэл таарсан байна. Үндсэн learner PROGRESS ба хувийн READING-ийг өөрчлөхгүй. Ажиллуулаагүй VM/K8s/Docker/Linux/cloud/hosted CI-г амжилттай гэж бичихгүй.

## 01:C11 · Linux, deploy, CI, арчилгаа

**Орох нөхцөл:** C08 бодит API/DB, C10 тест ба аюулгүй байдлын суурь.

**Материал:** C11-04 → C11-05. Тухайн module-ийн CHECKPOINT/SESSIONS болон ажиллах жишээтэй хамт нэмнэ.


**Нэг локал Linux service-ийг эхлүүлж оношлох**


- Тусгаарласан Linux орчны prerequisite шалгах; Bash cwd/pipe/exit/env ба ownership/permission-ийг бодит output-оор унших.

- Нэг minimal service unit, executable/cwd/user/env file, daemon reload/start/status/stop/restart/journal; дутуу config ба wrong-user кейс.

- Зөвхөн өөрийн process/service-д bounded failure→log→restore; системийн нийт өөрчлөлтийг багасгах.


**Төгсөх чадвар:** Өөрийн service-ийн асалт/алдаа/сэргэлтийг unit/config/log-оор тайлбарлах.


**FastAPI+PostgreSQL Compose ба DB оролцсон CI**


- Health fixture-ээс бодит app database service-name/port/limited-role/secret/migration/pool/readiness-д холбох.

- Rebuild/recreate ба persistence/volume; data volume-г устгахгүй тусдаа restore; startup/dependency failure.

- Fresh CI runner-д PostgreSQL service health/schema, required DB test no-skip gate, frontend npm ci/typecheck/test/build ба bounded E2E.

- Hosted run-гүй local rehearsal-г зөв шошголох; public publish шаардахгүй; one failed test prevents release.


**Төгсөх чадвар:** Өөрийн app/DB-ийг дахин байгуулж, DB integration skip болоогүй автомат шалгалт ба restore-г нотлох.


**Дуусах нотолгоо:** бүтэн тайлбар, ажилласан өөр жишээ, шийдээгүй шилжүүлэх ажил, эхийн яг хэсэг/огноо, тохирох static/тооцоо/runtime шалгалт, хөндлөн review; SESSIONS/checkpoint/индекс/каталог ба бэлтгэлийн бүртгэл таарсан байна. Үндсэн learner PROGRESS ба хувийн READING-ийг өөрчлөхгүй. Ажиллуулаагүй VM/K8s/Docker/Linux/cloud/hosted CI-г амжилттай гэж бичихгүй.

## 01:A01 · Системийн зааг, зэрэг хүсэлт ба гүйцэтгэл

**Орох нөхцөл:** C05 transaction/constraint, C08 idempotency, A01-01–03.

**Материал:** A01-04. Тухайн module-ийн CHECKPOINT/SESSIONS болон ажиллах жишээтэй хамт нэмнэ.


**PostgreSQL хоёр session-ий race ба retry-г мөрдөх**


- Тусдаа шинэ fixture schema/capacity1; хоёр session-ийн зориудын read-read-write-write race; confirmed count+remaining+receipt invariant.

- Bounded barrier/timeouts/worker exceptions/cleanup; transaction boundary-г synchronization цэгтэй холбох.

- Conditional UPDATE эсвэл row lock-оос нэг strategy; atomic receipt/payload conflict; isolation сонголт ба SQLSTATE serialization/deadlock retry зөвхөн бүх transaction.

- Commit-before/after-response failure ялгаа; independent өөр нөөцийн ажил; simulation/runtime evidence-г тусад нь хадгалах.


**Төгсөх чадвар:** Яг нэг confirmed, нэг receipt/нөлөө, bounded retry ба rollback-ийн бодит DB trace-г өөрийн үгээр хамгаалах.


**Дуусах нотолгоо:** бүтэн тайлбар, ажилласан өөр жишээ, шийдээгүй шилжүүлэх ажил, эхийн яг хэсэг/огноо, тохирох static/тооцоо/runtime шалгалт, хөндлөн review; SESSIONS/checkpoint/индекс/каталог ба бэлтгэлийн бүртгэл таарсан байна. Үндсэн learner PROGRESS ба хувийн READING-ийг өөрчлөхгүй. Ажиллуулаагүй VM/K8s/Docker/Linux/cloud/hosted CI-г амжилттай гэж бичихгүй.

## 01:A04 · Нэгдсэн бие даасан төсөл

**Орох нөхцөл:** A01–03, A04 хэмжүүр/ажиллагааны төлөвлөгөө; HTTP/Python тест.

**Материал:** A04-04. Тухайн module-ийн CHECKPOINT/SESSIONS болон ажиллах жишээтэй хамт нэмнэ.


**Бодит loopback ачаалал ба failure хэмжих гүүр**


- Нэг local synthetic service дээр bounded target guard/concurrency/duration/stop/cleanup-тай runner; шинэ олон monitoring хэрэгсэл шаардахгүй.

- Request бүр elapsed/status/business result/timeout; completed-latency p50/p95 ба errors/throughput, dataset/runtime/commit/config raw results.

- Closed-worker vs arrival-rate model-ийн ялгааг нэг удаашруулсан endpoint-оор харьцуулж coordinated omission-ийн хязгаарыг нэрлэх.

- Ачаалал дунд data invariant/permission/replay-г шалгах; нэг bottleneck before/after; failure-stop→recovery→restore/replay correctness.

- Багшийн өөр domain жишээ→өөрийн W6-ийн шийдээгүй load/incident work; template PASS-г evidence гэж үзэхгүй.


**Төгсөх чадвар:** Хэмжсэн latency/throughput/errors ба DB correctness бүхий raw тайлан, bounded failure/recovery trace.


**Дуусах нотолгоо:** бүтэн тайлбар, ажилласан өөр жишээ, шийдээгүй шилжүүлэх ажил, эхийн яг хэсэг/огноо, тохирох static/тооцоо/runtime шалгалт, хөндлөн review; SESSIONS/checkpoint/индекс/каталог ба бэлтгэлийн бүртгэл таарсан байна. Үндсэн learner PROGRESS ба хувийн READING-ийг өөрчлөхгүй. Ажиллуулаагүй VM/K8s/Docker/Linux/cloud/hosted CI-г амжилттай гэж бичихгүй.

## 03:WEB-01 · Модуль 01 — JavaScript-ийн бат суурь

**Орох нөхцөл:** тухайн лавлахын одоогийн prerequisite. **Материал:** одоогийн хичээлийн нарийн алдааг эхэд нь засна; давхар шинэ курс үүсгэхгүй.


**Truthy/falsy-ийн зөв хүрээ**



**Өөрчлөлтийн хил:** Одоогийн79–99 ба summary238-р мөрийг засаж, 4 утгатай нэг таамаглах дасгал нэм; шинэ BigInt курс нэмэхгүй.


**Төгсөх чадвар:** Boolean(0n), Boolean([]), Boolean("")-ийн ялгааг зөв тааж тайлбарлах.


**Дуусах нотолгоо:** бүтэн тайлбар, ажилласан өөр жишээ, шийдээгүй шилжүүлэх ажил, эхийн яг хэсэг/огноо, тохирох static/тооцоо/runtime шалгалт, хөндлөн review; SESSIONS/checkpoint/индекс/каталог ба бэлтгэлийн бүртгэл таарсан байна. Үндсэн learner PROGRESS ба хувийн READING-ийг өөрчлөхгүй. Ажиллуулаагүй VM/K8s/Docker/Linux/cloud/hosted CI-г амжилттай гэж бичихгүй.

## 03:WEB-02 · Модуль 02 — Асинхрон JavaScript

**Орох нөхцөл:** тухайн лавлахын одоогийн prerequisite. **Материал:** одоогийн хичээлийн нарийн алдааг эхэд нь засна; давхар шинэ курс үүсгэхгүй.


**HTTP status, body, parse, cancellation-ийг ялгах**



**Өөрчлөлтийн хил:** 06-fetch-api-ийн helper ба тайлбарыг зас; 5 мөртэй case table, нэг локал/зохиомол Response дасгал нэм. React дахь cancellation-ийг WEB08 руу холбож, шинээр давхар hook курс нэмэхгүй.


**Төгсөх чадвар:** 204 дээр body parse хийхгүй;404/abort/malformed JSON-ийн аль алхамд алдаа үүссэнийг ялгах; intentional cancel-ийг UI failure гэж харуулахгүй.


**Дуусах нотолгоо:** бүтэн тайлбар, ажилласан өөр жишээ, шийдээгүй шилжүүлэх ажил, эхийн яг хэсэг/огноо, тохирох static/тооцоо/runtime шалгалт, хөндлөн review; SESSIONS/checkpoint/индекс/каталог ба бэлтгэлийн бүртгэл таарсан байна. Үндсэн learner PROGRESS ба хувийн READING-ийг өөрчлөхгүй. Ажиллуулаагүй VM/K8s/Docker/Linux/cloud/hosted CI-г амжилттай гэж бичихгүй.

## 03:WEB-05 · Модуль 05 — Өгөгдлийн сан ба MongoDB

**Орох нөхцөл:** тухайн лавлахын одоогийн prerequisite. **Материал:** одоогийн хичээлийн нарийн алдааг эхэд нь засна; давхар шинэ курс үүсгэхгүй.


**Selectivity ба EXPLAIN-ийн бодит хэмжилт**



**Өөрчлөлтийн хил:** 07-indexing-performance-ийн нэг буруу дүрэм/зураг/summary-г зас; хазайлттай boolean эсвэл status dataset-ийн нэг before/after дасгал, бага dataset-д хэмжилтийн хязгаарын нэг тэмдэглэл нэм.


**Төгсөх чадвар:** nReturned,totalDocsExamined,totalKeysExamined ба ижил query-ийн үр дүнг харьцуулж index-ийн ашиг/зардлыг нөхцөлтэй тайлбарлах.


**Дуусах нотолгоо:** бүтэн тайлбар, ажилласан өөр жишээ, шийдээгүй шилжүүлэх ажил, эхийн яг хэсэг/огноо, тохирох static/тооцоо/runtime шалгалт, хөндлөн review; SESSIONS/checkpoint/индекс/каталог ба бэлтгэлийн бүртгэл таарсан байна. Үндсэн learner PROGRESS ба хувийн READING-ийг өөрчлөхгүй. Ажиллуулаагүй VM/K8s/Docker/Linux/cloud/hosted CI-г амжилттай гэж бичихгүй.

## 03:WEB-12 · Модуль 12 — WebSockets ба Real-time (нэмэлт гүнзгий)

**Орох нөхцөл:** тухайн лавлахын одоогийн prerequisite. **Материал:** одоогийн хичээлийн нарийн алдааг эхэд нь засна; давхар шинэ курс үүсгэхгүй.


**Reconnect дараах missing/duplicate event-ийн нотолгоо**



**Өөрчлөлтийн хил:** 08-scaling-production-д гурван event-ийн timeline, нэг хоёр-client дасгалын acceptance table нэм; optional Redis лаборатори шаардахгүй, local single-instance fixture хангалттай.


**Төгсөх чадвар:** ClientB тасарсан үеийн мессежийг cursor/history-оор нөхөхөд нэг messageID нэг л харагдахыг тайлбарлаж/шалгах; reconnect дангаараа recovery бишийг нотлох.


**Дуусах нотолгоо:** бүтэн тайлбар, ажилласан өөр жишээ, шийдээгүй шилжүүлэх ажил, эхийн яг хэсэг/огноо, тохирох static/тооцоо/runtime шалгалт, хөндлөн review; SESSIONS/checkpoint/индекс/каталог ба бэлтгэлийн бүртгэл таарсан байна. Үндсэн learner PROGRESS ба хувийн READING-ийг өөрчлөхгүй. Ажиллуулаагүй VM/K8s/Docker/Linux/cloud/hosted CI-г амжилттай гэж бичихгүй.

## 03:WEB-13 · Модуль 13 — GraphQL (нэмэлт гүнзгий)

**Орох нөхцөл:** тухайн лавлахын одоогийн prerequisite. **Материал:** одоогийн хичээлийн нарийн алдааг эхэд нь засна; давхар шинэ курс үүсгэхгүй.


**Operation, transport ба cache-ийн хил**



**Өөрчлөлтийн хил:** 16,150,191-р мөрийн тайлбар ба summary-г зас;2operation×transport-ийн нэг хүснэгт, нэг шийдвэрийн асуулт нэм. Full transport implementation хийхгүй.


**Төгсөх чадвар:** Query-г HTTP GET/POST-оор хүргэж болох; mutation-г GET хийхгүй; subscription transport-agnostic бөгөөд WS/SSE сонголттойг тайлбарлах.


**Дуусах нотолгоо:** бүтэн тайлбар, ажилласан өөр жишээ, шийдээгүй шилжүүлэх ажил, эхийн яг хэсэг/огноо, тохирох static/тооцоо/runtime шалгалт, хөндлөн review; SESSIONS/checkpoint/индекс/каталог ба бэлтгэлийн бүртгэл таарсан байна. Үндсэн learner PROGRESS ба хувийн READING-ийг өөрчлөхгүй. Ажиллуулаагүй VM/K8s/Docker/Linux/cloud/hosted CI-г амжилттай гэж бичихгүй.

## 04:CLOUD-01 · Модуль 01 — Виртуалчлалын үндэс

**Орох нөхцөл:** тухайн cloud модулийн өмнөх суурь нэгжүүд. **Материал:** одоогийн буруу/хэт ерөнхий тайлбарыг засаж, нэг бүрэн ажиллагааны лаборатори нэмнэ. Орчныг эерэгээр таньж тусгаарлах, failure ба restore, нотолгооны хил нь лабораторийн хэсэг.

- Абсолют isolation/full-para hierarchy-г summary/self-check хүртэл нэг утгатай засах.

- Өөрийн VM эсвэл ил шошготой fixture-д create→snapshot→өөрчлөлт→restore/clone dependency lab.

- Шинэ failure нөхцөлд snapshot юуг сэргээх/сэргээхгүй lifecycle report.


**Дуусах нотолгоо:** бүтэн тайлбар, ажилласан өөр жишээ, шийдээгүй шилжүүлэх ажил, эхийн яг хэсэг/огноо, тохирох static/тооцоо/runtime шалгалт, хөндлөн review; SESSIONS/checkpoint/индекс/каталог ба бэлтгэлийн бүртгэл таарсан байна. Үндсэн learner PROGRESS ба хувийн READING-ийг өөрчлөхгүй. Ажиллуулаагүй VM/K8s/Docker/Linux/cloud/hosted CI-г амжилттай гэж бичихгүй.

## 04:CLOUD-02 · Модуль 02 — CPU, санах ой, I/O виртуалчлал

**Орох нөхцөл:** тухайн cloud модулийн өмнөх суурь нэгжүүд. **Материал:** одоогийн буруу/хэт ерөнхий тайлбарыг засаж, нэг бүрэн ажиллагааны лаборатори нэмнэ. Орчныг эерэгээр таньж тусгаарлах, failure ба restore, нотолгооны хил нь лабораторийн хэсэг.

- Хоёр page mapping/offset/permission бүхий normal/error translation worked trace ба өөр бодлого.

- Instruction/device request-ийн normal/VM-exit/PV замын trace.

- RAM/dirty rate/network rate-ийн хүснэгтээр convergence/pause/abort шийдвэр ба шинэ case-ийн dossier.


**Дуусах нотолгоо:** бүтэн тайлбар, ажилласан өөр жишээ, шийдээгүй шилжүүлэх ажил, эхийн яг хэсэг/огноо, тохирох static/тооцоо/runtime шалгалт, хөндлөн review; SESSIONS/checkpoint/индекс/каталог ба бэлтгэлийн бүртгэл таарсан байна. Үндсэн learner PROGRESS ба хувийн READING-ийг өөрчлөхгүй. Ажиллуулаагүй VM/K8s/Docker/Linux/cloud/hosted CI-г амжилттай гэж бичихгүй.

## 04:CLOUD-03 · Модуль 03 — Контейнер ба Docker

**Орох нөхцөл:** тухайн cloud модулийн өмнөх суурь нэгжүүд. **Материал:** одоогийн буруу/хэт ерөнхий тайлбарыг засаж, нэг бүрэн ажиллагааны лаборатори нэмнэ. Орчныг эерэгээр таньж тусгаарлах, failure ба restore, нотолгооны хил нь лабораторийн хэсэг.

- 18+ mount/PGDATA contract засаж хуучин volume-ийг устгах/чимээгүй migrate хийхгүй тайлбарлах.

- Нэг тусгаар local project-д synthetic record, recreate persistence, custom-format backup, өөр volume дахь fresh restore лаб.

- Өгөгдлийн агуулга/constraint/шинэ бичилт, mount inspection ба rollback boundary-тай acceptance.


**Дуусах нотолгоо:** бүтэн тайлбар, ажилласан өөр жишээ, шийдээгүй шилжүүлэх ажил, эхийн яг хэсэг/огноо, тохирох static/тооцоо/runtime шалгалт, хөндлөн review; SESSIONS/checkpoint/индекс/каталог ба бэлтгэлийн бүртгэл таарсан байна. Үндсэн learner PROGRESS ба хувийн READING-ийг өөрчлөхгүй. Ажиллуулаагүй VM/K8s/Docker/Linux/cloud/hosted CI-г амжилттай гэж бичихгүй.

## 04:CLOUD-04 · Модуль 04 — Container orchestration (Kubernetes)

**Орох нөхцөл:** тухайн cloud модулийн өмнөх суурь нэгжүүд. **Материал:** одоогийн буруу/хэт ерөнхий тайлбарыг засаж, нэг бүрэн ажиллагааны лаборатори нэмнэ. Орчныг эерэгээр таньж тусгаарлах, failure ба restore, нотолгооны хил нь лабораторийн хэсэг.

- Нэг local namespace/image, Deployment/Service/config/resources/probes бүхий lab.

- Bad image/selector/readiness/OOM/Pending-ийг events/log/endpoints-аар ялгаж засах.

- Failed rollout→undo, least-privilege deny/secret/PVC boundary ба шинэ fault-ийн operational dossier.


**Дуусах нотолгоо:** бүтэн тайлбар, ажилласан өөр жишээ, шийдээгүй шилжүүлэх ажил, эхийн яг хэсэг/огноо, тохирох static/тооцоо/runtime шалгалт, хөндлөн review; SESSIONS/checkpoint/индекс/каталог ба бэлтгэлийн бүртгэл таарсан байна. Үндсэн learner PROGRESS ба хувийн READING-ийг өөрчлөхгүй. Ажиллуулаагүй VM/K8s/Docker/Linux/cloud/hosted CI-г амжилттай гэж бичихгүй.

## 04:CLOUD-05 · Модуль 05 — Сүлжээ ба хадгалалтын виртуалчлал

**Орох нөхцөл:** тухайн cloud модулийн өмнөх суурь нэгжүүд. **Материал:** одоогийн буруу/хэт ерөнхий тайлбарыг засаж, нэг бүрэн ажиллагааны лаборатори нэмнэ. Орчныг эерэгээр таньж тусгаарлах, failure ба restore, нотолгооны хил нь лабораторийн хэсэг.

- Local request→DNS→route/NAT→filter→listener trace, нэг DNS ба нэг deny case.

- Block/file/object update/delete/persistence/backup contract-ийг fixture-ээр харьцуулах.

- Workload/permission/recovery-based сонголт, шинэ failure report; universal ranking-ийг засах.


**Дуусах нотолгоо:** бүтэн тайлбар, ажилласан өөр жишээ, шийдээгүй шилжүүлэх ажил, эхийн яг хэсэг/огноо, тохирох static/тооцоо/runtime шалгалт, хөндлөн review; SESSIONS/checkpoint/индекс/каталог ба бэлтгэлийн бүртгэл таарсан байна. Үндсэн learner PROGRESS ба хувийн READING-ийг өөрчлөхгүй. Ажиллуулаагүй VM/K8s/Docker/Linux/cloud/hosted CI-г амжилттай гэж бичихгүй.

## 04:CLOUD-06 · Модуль 06 — Үүлэн тооцооллын загвар

**Орох нөхцөл:** тухайн cloud модулийн өмнөх суурь нэгжүүд. **Материал:** одоогийн буруу/хэт ерөнхий тайлбарыг засаж, нэг бүрэн ажиллагааны лаборатори нэмнэ. Орчныг эерэгээр таньж тусгаарлах, failure ба restore, нотолгооны хил нь лабораторийн хэсэг.

- NIST characteristics/service-specific responsibility-г counterexample-тай нэг утгатай болгох.

- Synthetic workload-ийн compute/storage/request/network/log/support cost calculation ба rate/date assumptions.

- Хоёр deployment/service хувилбарын control/security/recovery/TCO report, workload өөрчлөх threshold.


**Дуусах нотолгоо:** бүтэн тайлбар, ажилласан өөр жишээ, шийдээгүй шилжүүлэх ажил, эхийн яг хэсэг/огноо, тохирох static/тооцоо/runtime шалгалт, хөндлөн review; SESSIONS/checkpoint/индекс/каталог ба бэлтгэлийн бүртгэл таарсан байна. Үндсэн learner PROGRESS ба хувийн READING-ийг өөрчлөхгүй. Ажиллуулаагүй VM/K8s/Docker/Linux/cloud/hosted CI-г амжилттай гэж бичихгүй.

## 04:CLOUD-07 · Модуль 07 — Cloud практик

**Орох нөхцөл:** тухайн cloud модулийн өмнөх суурь нэгжүүд. **Материал:** одоогийн буруу/хэт ерөнхий тайлбарыг засаж, нэг бүрэн ажиллагааны лаборатори нэмнэ. Орчныг эерэгээр таньж тусгаарлах, failure ба restore, нотолгооны хил нь лабораторийн хэсэг.

- Нэг event workload-д duplicate/timeout/partial-failure ба durable idempotent effect lab.

- IaC validate→reviewed plan→state/drift/replacement analysis→backup/restore/cleanup dossier.

- Local/mock ба тусдаа зөвшөөрөх live sandbox gate, identity/quota/budget/verified cleanup-ийг ялгах.


**Дуусах нотолгоо:** бүтэн тайлбар, ажилласан өөр жишээ, шийдээгүй шилжүүлэх ажил, эхийн яг хэсэг/огноо, тохирох static/тооцоо/runtime шалгалт, хөндлөн review; SESSIONS/checkpoint/индекс/каталог ба бэлтгэлийн бүртгэл таарсан байна. Үндсэн learner PROGRESS ба хувийн READING-ийг өөрчлөхгүй. Ажиллуулаагүй VM/K8s/Docker/Linux/cloud/hosted CI-г амжилттай гэж бичихгүй.

## 04:CLOUD-08 · Модуль 08 — Аюулгүй байдал, гүйцэтгэл, шалгалт

**Орох нөхцөл:** тухайн cloud модулийн өмнөх суурь нэгжүүд. **Материал:** одоогийн буруу/хэт ерөнхий тайлбарыг засаж, нэг бүрэн ажиллагааны лаборатори нэмнэ. Орчныг эерэгээр таньж тусгаарлах, failure ба restore, нотолгооны хил нь лабораторийн хэсэг.

- Local service-д least-privilege deny/secret-log audit/image review/incident tabletop.

- Representative baseline ба өөр load/resource profile-ийн latency percentiles/throughput/error/saturation measurement.

- Шинэ fault+workload-ийн recovery/RPO-RTO/SLO/cost dossier; уншсаныг mastery гэж хэлэхгүй wording.


**Дуусах нотолгоо:** бүтэн тайлбар, ажилласан өөр жишээ, шийдээгүй шилжүүлэх ажил, эхийн яг хэсэг/огноо, тохирох static/тооцоо/runtime шалгалт, хөндлөн review; SESSIONS/checkpoint/индекс/каталог ба бэлтгэлийн бүртгэл таарсан байна. Үндсэн learner PROGRESS ба хувийн READING-ийг өөрчлөхгүй. Ажиллуулаагүй VM/K8s/Docker/Linux/cloud/hosted CI-г амжилттай гэж бичихгүй.

## Үнэлгээ, давтлага, хугацааны шинэчилсэн баримжаа

Тайлбарын учир, шинэ кейст хэрэглэх чадвар, нотолгоо ба хязгаар, бие даасан шилжүүлэлтийг шалгана. Security, permission, integrity, accessibility, restore-ийн зайлшгүй кейсийг aggregate оноогоор орлуулахгүй. Дараагийн суултад өмнөх гол механизмыг тэмдэглэлгүй сэргээж, хожим өөр оролт/орчинд давтан шалгана.

Шинэ агуулгын нийт хугацааг хуучин 52 нэгжийн нийлбэрээр батлагдсан гэж үзэхгүй. Эхлээд бүх нэмэлтийн ажил/шалгуурыг бэлтгэж, суралцагчийн бодит оролдлогын дараа хугацааны хүрээг шинэчилнэ. 10 цаг/долоо хоногт амжихгүй бол хуанлийг сунгана.

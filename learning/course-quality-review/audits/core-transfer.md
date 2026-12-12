# C/A үндсэн замын агуулга ба цагийн нөлөөний аудит

2026-11-11 · **Аудит: 18 курс, 52 хичээл** · Энэ файлд хичээл нэмээгүй.

`core-transfer` нэр нь анхны delegation-оос үлдсэн. Дараа нь хүрээг өөрчилж, энэ агент зөвхөн тавиур01 C00–C13/A01–A04-ийг шалгасан. Тавиур05 зургаан курсийг root тусдаа шалгана. Нэгтгэсэн машинд уншигдах нарийн бүртгэл: [core-transfer.json](core-transfer.json).

## Дүгнэлт

**10 цаг/долоо хоногоос болж C/A агуулгыг хассан гэдэг шууд нотолгоо олдоогүй.** Харин заасан үр дүнгээ өөрөө гүйцэтгэхэд дутуу байгаа тодорхой тайлбарлах гүүрийг **7 курсээс** илрүүлсэн. Эдгээрийг хичээлийн богино хэмжээ, нэр томьёоны тоо, framework-ийн дутагдлаар бус **тайлбарласан механизм → зайлшгүй бие даасан үр дүн** гэсэн холбоогоор сонгосон.

Хичээлүүдэд бодит объект, оролт/үйлдэл/гаралт, мөрийн үүрэг, normal/boundary/failure, тусдаа өөр домэйны дадлага, хүлээлт/ажиллуулсан хүрээ, assisted/independent-ийн ялгаа байна. Гурван ID-тай модуль гэдэг нь гурван богино лекц гэсэн үг биш.

- Аудит эхлэх үеийн [ROADMAP:94](../../../.obsidian/library-audit/content-first-2026-11-11/before/ROADMAP.md) ба [AI_GUIDE:24](../../../.obsidian/library-audit/content-first-2026-11-11/before/AI_GUIDE.md) нь 2–3 суултыг дээд хязгаар биш, нэгж13–20цаг байж болно гэж шууд хэлсэн.
- [C07-ийн төсвийн нөхцөл](../../../.obsidian/library-audit/content-first-2026-11-11/before/ROADMAP.md) нь HTML/CSS/JS батлагдахгүй бол нөхөлт ба хугацааг нэмж шинэчлэхийг заасан.
- C13/W5-ийн40–60, A04/W6-ийн60–90 нь feature scope-д шууд нөлөөлсөн өгүүлбэртэй. Энэ бол **project envelope-ийн нотолгоо**, тодорхой prerequisite/чанарыг10цагийн улмаас хассан шалтгааны нотолгоо биш.
- Root аудитын явцад ROADMAP/AI_GUIDE-д content-first дүрэм нэмээд W5-ийн fit cap-ийг ROADMAP-аас арилгаснаа мэдээлсэн. Иймээс хуучин cap-ийн нотолгоог дээрх before snapshot-д холбоно. 52 эх хичээл энэ аудитын үед өөрчлөгдөөгүй тул тэдгээрийн cap хэллэгийг дараагийн authoring-д нийцүүлэх шаардлага хэвээр.

## Шаардлагатай гүүрийн дараалал

| Курс | Эрэмбэ | Нэмэх хязгаартай багц | Нөхцөл |
| --- | --- | --- | --- |
| C06 | P2 | Хүснэгтээс хоёр тайлбартай график файл гаргах | Одоогийн outcome-г давахад хэрэгтэй |
| C07 | P2 | Батлагдаагүй вебийн суурийг нөхөх салаа | Оношлогоогоор суурь батлагдаагүй үед |
| C08 | P1 | Хоёр зохиомол password account-ийн нэвтрэлтээс DB session хүртэл | Одоогийн outcome-г давахад хэрэгтэй |
| C09 | P2 | URL ба хэрэглэгчийн төлөвтэй list/detail урсгал | Одоогийн outcome-г давахад хэрэгтэй |
| C11 | P1 | Нэг локал Linux service-ийг эхлүүлж оношлох; FastAPI+PostgreSQL Compose ба DB оролцсон CI | Одоогийн outcome-г давахад хэрэгтэй |
| A01 | P1 | PostgreSQL хоёр session-ий race ба retry-г мөрдөх | Одоогийн outcome-г давахад хэрэгтэй |
| A04 | P1 | Бодит loopback ачаалал ба failure хэмжих гүүр | Одоогийн outcome-г давахад хэрэгтэй |

P1 нь одоогийн mandatory security/ажиллагаа/advanced demonstration-д хамгийн их нөлөөлнө. P2 нь prerequisite эсвэл бүтээл гаргах тайлбарын гүүр. Энэ нь deadline, тогтсон unit/hour ceiling эсвэл бүх суралцагчид ижил цаг шаардах үнэлгээ биш.

### C06 · Өгөгдөл шинжлэх, статистик

**Одоогийн хүрээ:** pandas quality/filter/merge/group/timezone, descriptive/conditional statistics ба bias; reproducible тайлан/график/license/leakage.

- Текст bar-аас экспортлох Figure/Axes/label/save алхамд хүрэх ажилласан тайлбарт гүүр алга; хоёр график хийхийг бие даалтад шууд шилжүүлсэн.

**Хүснэгтээс хоёр тайлбартай график файл гаргах.** Нэг aggregate хүснэгтийн мөр/багана→Figure/Axes объект; bar ба histogram эсвэл time-series line-ийн сонголт. Нэр/нэгж/n/missing тайлбар, legend, zero baseline ба category/time ялгаа. Нэг plotting хэрэгслээр savefig, PNG/SVG/PDF-ийн сонголт, Монгол фонт/overflow-ийг нүдээр шалгах. Өөр өгөгдлийн guided export→өөрийн шийдээгүй хоёр график; source/script/output-ийн дахин гаргах холбоо.

**Батлах үр дүн:** Хоёр зөв нэр/нэгжтэй графикийг эх өгөгдлөөс script-ээр дахин гаргаж, дүрслэл/агрегацийн шийдвэрээ тайлбарлах.

**Нотолгоо:** `learning/lessons/C06/C06-03.md:40`; `learning/lessons/C06/CHECKPOINT.md:12`; `learning/lessons/C06/C06-03.md:39`.

Энэ нь шинэ өргөн статистикийн курс нэмэх санал биш. Mean/median/хуваарь/P(A|B)/bias/leakage-ийн одоогийн тайлбарууд тодорхой. Гүүр байхгүйг10цагтай холбох шууд шалтгаан олдоогүй.

### C07 · Вебийн нөхөлт, JavaScript/TypeScript

**Одоогийн хүрээ:** Өмнөх вебийн тодорхой чадвар батлагдсан нөхцөлд accessible form/CSS, DOM/fetch/states, JS differences, TS unknown/runtime validation.

- Суурь батлагдаагүй тохиолдолд аль чадварыг, ямар дарааллаар нөхөх нь core material-д тодорхой биш. CSS selector/cascade/specificity/box model/layout-ийг тогтоох гүүр шаардлагатай суралцагчид богино summary хангалтгүй.
- JS-ээс өмнө Python сурсан боловч өмнөх JS чадвар батлагдаагүй хүнд callback/arrow/destructuring/spread/module/Promise-ийн зарим syntax-н гүүр нөхцөлтэй хэрэгтэй.

**Батлагдаагүй вебийн суурийг нөхөх салаа.** Тусдаа богино HTML semantic structure/links/forms шалгалт; CSS selector→declaration→cascade/inheritance→box model гэсэн харагдах before/after. Нэг form/layout дээр normal flow, flex/grid-ээс зорилгод хэрэгтэй нэг арга, relative sizing/overflow/responsive/focus/DevTools. JS value/function/callback/arrow/object/array/copy/module-ийг нэг DOM event дээр мөрдөх; Promise→await→error гэсэн дараалал. Чадвар тус бүрийг existing full-stack1/MDN-ийн яг хэсэгт map хийж дахин бүхэл хуучин курс шаардахгүй; эзэмшсэн чадварыг алгасах нотолгоо.

**Батлах үр дүн:** Өөрийн шинэ form/layout/fetch-ийг snippet-ийн ойлгоогүй мөргүйгээр бүтээх; баталсан суурийг давтаж ачаалахгүй.

**Нотолгоо:** `.obsidian/library-audit/content-first-2026-11-11/before/ROADMAP.md:156`; `learning/lessons/C07/C07-01.md:27`; `learning/lessons/C07/C07-02.md:39`.

Энэ нь24–36цагт хүчээр багтаахыг хориглосон одоогийн дүрмийг бодитоор хэрэгжүүлэх нөхөлт. Өмнөх бүх суралцагчид заавал шинээр HTML/CSS курс нэмэх санал биш.

### C08 · Python API ба PostgreSQL

**Одоогийн хүрээ:** FastAPI strict models/dependency/ASGI, Psycopg pool/transaction/idempotency, Argon2/JWT/auth lifecycle; өөрийн W3 CRUD/auth.

- Token/password helper ба өөрийн password login/DB identity lifecycle-ийн хооронд тайлбарласан бага integration байхгүй.
- Opaque-session bridge нь persistence/revoke/owner-ийг аль хэдийн харуулдаг ч password verify→generic error→login throttling→JWT issuance→durable jti/revoke гэсэн сонгосон W3 замыг орлохгүй.

**Хоёр зохиомол password account-ийн нэвтрэлтээс DB session хүртэл.** Account fixture/schema ба Argon2 verify; password/username шалгах boundary, generic error ба secret-free startup. Login attempt counter/window/backoff-ийн нэг bounded бодлого, account/IP ялгаа, denial-of-service tradeoff ба clock-оор шалгах кейс. JWT issuance→current_user→owner query→durable revoked jti/expiry cleanup; restart дараах revoke кейс. C10 secure_api ба bridge_demo-г дахин бичихгүйгээр ялгааг мөрдөх guided trace; W3-оос өөр domain-ийн жижиг login жишээ, шийдээгүй transfer.

**Батлах үр дүн:** Login/expiry/logout/replay/restart/throttle ба хоёр хэрэглэгчийн deny тестийг өөрийн W3-д учиртай холбох.

**Нотолгоо:** `learning/lessons/C08/C08-03.md:30`; `learning/lessons/C08/C08-03.md:88`; `learning/examples/bridge_demo/README.md:51`; `learning/lessons/C08/C08-03.md:114`.

Raw crypto хийх, OAuth provider олонтоо нэмэх санал биш. Bridge_demo-ийн байгаа нэгтгэсэн DB/browser урсгалыг хасаж тооцоогүй. Одоогийн live verification-ийн дутуу хүрээ нь өөрөө teaching gap-ийн шалтгаан биш.

### C09 · React ба системийн холбоо

**Одоогийн хүрээ:** State/props/controlled form, stale-response cleanup, hash navigation/CORS, component/browser tests ба хоёр account-ийн W3.

- Hash demo→URL parameter/detail route/back-forward/direct refresh→auth change ба хуучин data clear гэсэн нэг холбоотой guided route байхгүй; шаардлага нь бие даалтад гардаг.

**URL ба хэрэглэгчийн төлөвтэй list/detail урсгал.** Нэг maintained routing арга сонгож path/query parameter→parse→load→404/401/error→UI-г мөрдөх; framework-үүдийг давхар шаардахгүй. Back/forward/direct URL/refresh ба route source-of-truth; filter state-ийг URL-тай холбох. User өөрчлөгдөхөд old data/cache/late response арилгах ба login/logout boundary; server permission-ийг client guard-аар орлуулахгүй. Guided small two-route жишээ→өөрийн W3 шийдээгүй route; component ба real-server tests-ийн ялгаа.

**Батлах үр дүн:** Deep link ба хэрэглэгч солиход зөв UI state, data leakage-гүй route урсгал.

**Нотолгоо:** `learning/lessons/C09/C09-02.md:60`; `learning/lessons/C09/C09-02.md:62`; `learning/lessons/C09/CHECKPOINT.md:10`; `learning/examples/bridge_demo/README.md:3`.

Existing teacher bridge байхад 'full-stack жишээ огт алга' гэж дүгнээгүй. Next.js/SSR/RSC/TanStack Query-г автоматаар нэмэх санал биш; богино URL/auth гүүр хангалттай.

### C11 · Linux, deploy, CI, арчилгаа

**Одоогийн хүрээ:** Health/process/env/log/network/TLS/proxy; image/Compose/CI; backup/restore/migration/rollback/runbook.

- Read-only Linux commands-аас өөрийн service-ийг анх үүсгэх user/path/env/unit/start/stop/log lifecycle руу очих scaffold дутуу.
- Compose-ийн салангид health+DB зураг нь өөрийн FastAPI pool/DB hostname/secrets/migration/readiness/volume-ийг холбоход давах хэрэгтэй алхмуудыг заахгүй.
- Python-only DB-skip CI sample-аас actual temporary PostgreSQL+frontend/browser gate рүү шилжүүлэх ажилласан гүүр дутуу.

**Нэг локал Linux service-ийг эхлүүлж оношлох.** Тусгаарласан Linux орчны prerequisite шалгах; Bash cwd/pipe/exit/env ба ownership/permission-ийг бодит output-оор унших. Нэг minimal service unit, executable/cwd/user/env file, daemon reload/start/status/stop/restart/journal; дутуу config ба wrong-user кейс. Зөвхөн өөрийн process/service-д bounded failure→log→restore; системийн нийт өөрчлөлтийг багасгах.

**Батлах үр дүн:** Өөрийн service-ийн асалт/алдаа/сэргэлтийг unit/config/log-оор тайлбарлах.

**FastAPI+PostgreSQL Compose ба DB оролцсон CI.** Health fixture-ээс бодит app database service-name/port/limited-role/secret/migration/pool/readiness-д холбох. Rebuild/recreate ба persistence/volume; data volume-г устгахгүй тусдаа restore; startup/dependency failure. Fresh CI runner-д PostgreSQL service health/schema, required DB test no-skip gate, frontend npm ci/typecheck/test/build ба bounded E2E. Hosted run-гүй local rehearsal-г зөв шошголох; public publish шаардахгүй; one failed test prevents release.

**Батлах үр дүн:** Өөрийн app/DB-ийг дахин байгуулж, DB integration skip болоогүй автомат шалгалт ба restore-г нотлох.

**Нотолгоо:** `learning/lessons/C11/C11-01.md:59`; `learning/lessons/C11/C11-02.md:50`; `learning/lessons/C11/C11-02.md:75`; `learning/lessons/C11/CHECKPOINT.md:10`.

Docker engine/hosted CI өмнө ажиллаагүй нь энэ finding-ийн дан шалтгаан биш; тайлбар ба шаардлагын хоорондох concrete construction steps дутууг заасан. Public TLS/cloud шинэ mandatory prerequisite болгохгүй.

### A01 · Системийн загвар, concurrency, performance

**Одоогийн хүрээ:** Modular/data boundaries, concurrency/isolation/locks/idempotency, profiling/query/cache freshness/tenant correctness.

- Deterministic schedule→бодит two-connection interleaving/barrier/transaction-abort retry руу шилжих нэг worked laboratory дутуу. Barrier, worker failure propagation, timeouts/cleanup/retry бүх transaction-ийг хамрахыг гаднаас бие даан холбох шаардлагатай.

**PostgreSQL хоёр session-ий race ба retry-г мөрдөх.** Тусдаа шинэ fixture schema/capacity1; хоёр session-ийн зориудын read-read-write-write race; confirmed count+remaining+receipt invariant. Bounded barrier/timeouts/worker exceptions/cleanup; transaction boundary-г synchronization цэгтэй холбох. Conditional UPDATE эсвэл row lock-оос нэг strategy; atomic receipt/payload conflict; isolation сонголт ба SQLSTATE serialization/deadlock retry зөвхөн бүх transaction. Commit-before/after-response failure ялгаа; independent өөр нөөцийн ажил; simulation/runtime evidence-г тусад нь хадгалах.

**Батлах үр дүн:** Яг нэг confirmed, нэг receipt/нөлөө, bounded retry ба rollback-ийн бодит DB trace-г өөрийн үгээр хамгаалах.

**Нотолгоо:** `learning/lessons/A01/A01-02.md:90`; `learning/lessons/A01/A01-02.md:95`; `learning/lessons/A01/CHECKPOINT.md:10`; `learning/lessons/A01/A01-03.md:6`.

Кэш сервер, microservices, queue-г нэрээр нь нэмэхгүй. Байгаа A01 концепцийн тайлбар зөв; runnable scope ба mandatory demonstration-ийн хоорондох гүүрийг л нөхнө.

### A04 · Ахисан бие даасан систем — W6

**Одоогийн хүрээ:** Advanced capstone design/implementation/CI/release, data+retrieval decision, actual bounded load/failure/restore, unseen change and defense.

- Өмнөх модульд actual HTTP load generator/measurement harness заагаагүй атлаа W6-д бодит load command/config/raw result шаардана. Percentile synthetic арифметик→тайм-аут/response mix/arrival model-той loopback load руу шилжих worked scaffold алга.

**Бодит loopback ачаалал ба failure хэмжих гүүр.** Нэг local synthetic service дээр bounded target guard/concurrency/duration/stop/cleanup-тай runner; шинэ олон monitoring хэрэгсэл шаардахгүй. Request бүр elapsed/status/business result/timeout; completed-latency p50/p95 ба errors/throughput, dataset/runtime/commit/config raw results. Closed-worker vs arrival-rate model-ийн ялгааг нэг удаашруулсан endpoint-оор харьцуулж coordinated omission-ийн хязгаарыг нэрлэх. Ачаалал дунд data invariant/permission/replay-г шалгах; нэг bottleneck before/after; failure-stop→recovery→restore/replay correctness. Багшийн өөр domain жишээ→өөрийн W6-ийн шийдээгүй load/incident work; template PASS-г evidence гэж үзэхгүй.

**Батлах үр дүн:** Хэмжсэн latency/throughput/errors ба DB correctness бүхий raw тайлан, bounded failure/recovery trace.

**Нотолгоо:** `learning/lessons/A04/A04-01.md:34`; `learning/lessons/A04/A04-03.md:34`; `learning/lessons/A04/A04-03.md:48`; `learning/lessons/A04/A04-03.md:131`.

60–90г curriculum ceiling болгохгүй. Bounded capstone хадгалж хугацааг үр дүнгийн дараа estimate болгоно; бүх senior/distributed systems scope руу автоматаар тэлэхгүй. Live cloud/API/public publish нь энэ гүүрийн prerequisite биш.

## Үндэслэлтэйгээр тэлэхгүй үлдээсэн11курс

| Курс | Шийдвэр ба төгсөх үр дүн |
| --- | --- |
| C00 · Одоогийн чадвар ба хэрэгцээ | deliberate_scope; Бодит оролдлогын зураг, тусламжийн хэмжээ, эхний нөхөх нэгжийг сонгох. Оношлогоог бүрэн програмчлалын курс болгох шаардлагагүй; бүрэн шийдлээр урьдчилан нөхөх нь оношлогоог эвдэнэ. |
| C01 · Компьютер, файл, хэрэгсэл, Git | no_time_cap_evidence; Өөрийн шинэ хавтаснаас script ажиллуулах, cwd/interpreter/exit-ийг ялгах. Өөрийн өөрчлөлтийг diff/commit-аар хянаж аюулгүй restore тайлбарлах. Бодит объект→оролт→үйлдэл→гаралт, тайлбарласан команд, хүлээлт/алдаа, өөр домэйны ажил бий. Git collaboration-ийн өргөн хүрээ C13-д; энэ модульд бүгдийг давхар нэмэх шаардлагагүй. |
| C02 · Python ба програмчлал | deliberate_scope; Өөр домэйны validated CSV→тайлан CLI бүтээх. Normal/boundary/invalid тест, debugger trace, RED→GREEN ба давтан ажиллахын үр дүнг тайлбарлах. Class/OOP, decorator, generator, async бүгдийг энд заавал оруулах нь W1-ийн зорилгоос давна. C08-01 model/class/Annotated/decorator-ийг хэрэгтэй цэгт нь тайлбарладаг. Гурван ID=гурван богино лекц гэж тайлбарлахгүй. |
| C03 · Алгоритм, өгөгдлийн бүтэц, математик сэтгэлгээ | deliberate_scope; W1 duplicate хоёр аргын утга/хугацаа/санах ойг харьцуулах. Invariant, search prerequisite, graph cycle, recursion termination-ийг өөр оролтод хэрэглэх. Binary-search байрлал/утга, tree/general graph, immutable copy-ийн O(V²) өртөг хүртэл ил тайлбарлагдсан. DP, balanced trees, weighted shortest paths, formal discrete mathematics-ийн бүтэн курс нь энэ модулийн амлалт биш; тусдаа өргөтгөсөн чиглэлтэй давхардуулахгүй. |
| C04 · OS, сүлжээ, HTTP, оношлогоо | deliberate_scope; Өөрийн local fixture-ийн200/404/timeout/invalidJSON ба process/port/log-оор эхний эвдэрсэн шатыг тогтоох. DNS/TLS/ACL-г runtime шалгаагүй нь агуулга хассан нотолгоо биш; жишээний хүрээг зөв ялгасан. Packet internals, virtual memory, routing/subnet-ийн бүтэн курсийг энд механикаар нэмэхгүй. |
| C05 · SQL ба найдвартай өгөгдөл | no_time_cap_evidence; W2 schema/constraints/тайланг эх CSV-тэй тулгах. Parameterized SQL, rollback, additive migration ба шинэ target restore-ийг бодитоор нотлох. NULL/CHECK/NOTNULL, LEFT JOIN count, ON_ERROR_STOP, sequence/cache/restore хүртэл заасан. CTE/window function бол хэрэгцээнд сонгох нэмэлт; одоогийн checkpoint-д шаардаагүйг omission гэж тооцохгүй. Хоёр connection concurrency-ийн гүүрийг A01-д нөхөх нь зөв. |
| C10 · Найдвартай код, тест, эрх, security | no_time_cap_evidence; W3-ийн бодит bug RED→GREEN/refactor, scope-той coverage ба mandatory security/data-integrity matrix. C08-ийн password-login гүүр, C11-ийн CI гүүрийг энд давхар шинэ module болгохгүй. Бүх web security-г нэг course-д бүтэн мэргэшил болгох нь одоогийн нийт замын зориудын хилээс давна. |
| C12 · AI интеграц ба үнэлгээ | deliberate_scope; Human-reviewed frozen cases, contract tests, baseline/candidate comparison ба AI үлдээх/татгалзах үндэслэл. Live adapter/deadline/provider SDK-г гүйцэд хэрэгжүүлээгүй нь ил тод, spend/provider сонголтын gate-тэй; 10цагийн omission гэж нэрлэхгүй. User live integration сонговол credentialгүй mocked transport хүртэл concrete adapter материал бэлтгэх хэрэгтэй боловч энэ audit тухайн provider сонгоогүй. Модель сургах курс биш. |
| C13 · Бүтээгдэхүүн, хамтын ажил, бие даасан төсөл | deliberate_scope; Нэг хэрэгцээтэй жижиг өөрийн бүтээгдэхүүнийг mandatory cases/README/runbook/restore/new requirement-тай хамгаалах. Энэ нь цаг project scope-д шууд нөлөөлсөн баримт мөн. Гэхдээ10цаг/долоо хоногоос болж core curriculum concept хассан гэдэг causality нотлоогүй. Нэг bounded capstone бол deliberate instructional design. Content-first шинэчлэлд40–60г зорилтот амлалт бус хуучин estimate гэж тэмдэглэж, ойлголт/чанарыг тайрах заавар болгохгүй; payments/upload/chat-ийг W5-д хүчээр чихэх шаардлагагүй. |
| A02 · Өгөгдлийн урсгал, тасалдал, чанар | deliberate_scope; Нэг файл эсвэл API source-ийн өөрийн pipeline, replay/rollback/source drift, schema migration, reconciliation/restore evidence. Checkpoint файл ЭСВЭЛ API, bounded batch ЭСВЭЛ хэрэгцээтэй chunk-ийг зөвшөөрдөг. Сая мөр/queue/lease/COPY/real-API бүх хувилбарыг заавал нэмж болохгүй. Durable chunk/API pagination сонгосон төслийн шаардлага гарвал source-stable cursor+atomic checkpoint+lease гүүрийг тусгайлан бэлтгэнэ; энэ нь одоогийн бүх суралцагчид compulsory omission биш. |
| A03 · Эхтэй retrieval/AI ба шударга үнэлгээ | deliberate_scope; Human-reviewed split/eval protocol, permission/provenance tests, bounded prototype ба AI үлдээх/decline шийдвэр. Live generative RAG/embedding/vector DB хийгдээгүйг ил тод ялгасан. Бүх тохиолдолд embedding/reranker/agent нэмэх нь content-first чанар биш. Бодит generative path сонговол claim/source semantic rubric ба access-revocation/index-update lab-ийг тухайн source/provider-тэй гүнзгийрүүлэх боловч одоогийн extractive path нь сурах зорилгыг хангаж болно. |

Эдгээр нь бүх IT/CS сэдэв эсвэл ажил мэргэжлийн бүх шатны бүрэн мэргэшил гэсэн дүгнэлт биш. Жишээлбэл C03-д DP, C05-д бүх SQL, A02-д заавал streaming/queue, A03-д заавал vector DB, C12-д заавал төлбөртэй API нэмэх нь одоогийн outcome-д тулгуурлаагүй тэлэлт болно. Шинэ зорилго сонгосон үед тухайн шаардлагатай гүнзгийрлийг тусад нь төлөвлөнө.

## Шинээр нээсэн анхдагч эхүүд

Бүгдийг2026-11-11-нд энэ аудитын үед нээсэн. Эхүүд **гүүрийн механизм/шаардлагыг** дэмжинэ; нэмэлт хэдэн цаг/нэгж зайлшгүй хэрэгтэйг судалгаагаар тогтоосон гэж тайлбарлахгүй.

- [matplotlib](https://matplotlib.org/stable/users/explain/quick_start.html) — A simple example; Parts of a Figure; Axes. Figure/Axes/labels гэсэн concrete interface нь export гүүрийг боловсруулах албан ёсны суурь; шинэ tool-ийн өргөн курс шаарддаггүй.
- [mdn_css](https://developer.mozilla.org/en-US/curriculum/core/css-fundamentals/) — Basic CSS syntax; Selectors; The box model; Handling conflicts in CSS. CSS-ийн суурь mechanics нь зөвхөн width/media-query-ээс өргөн; хэрэгтэй нөхөлтийг оношлогоогоор сонгоно.
- [owasp_auth](https://cheatsheetseries.owasp.org/cheatsheets/Authentication_Cheat_Sheet.html) — Authentication and Error Messages; Login Throttling; Account Lockout. Login response ба automated attack control нь password verify-ээс өөр boundary; account/IP/window/lockout-ийн usability/DoS нөхцөлтэй.
- [react_patterns](https://react.dev/learn/build-a-react-app-from-scratch) — Step2: Build Common Application Patterns; Routing; Data Fetching. Build tool нь routing/data fetching-ийг бүрэн шийдэхгүй; list/detail URL гүүр хэрэгтэй байж болох ч framework бүрийг давхар нэмэх шаардлагагүй.
- [systemd](https://raw.githubusercontent.com/systemd/systemd/main/man/systemd.service.xml) — Description; [Unit]/[Service]/[Install]; Type=/ExecStart=. Service unit process lifecycle/config-г encode хийдэг; status команд нь анхны unit байгуулахыг орлохгүй. freedesktop hosted latest/devel pages timed out; primary systemd repository manual XML successfully opened.
- [github_pg](https://docs.github.com/en/actions/tutorials/use-containerized-services/create-postgresql-service-containers) — Prerequisites; Running jobs in containers; Running jobs directly on runner machine. PostgreSQL service health ба runner/container network-ийн concrete жишээ нь DB test skip-гүй CI гүүрийг дэмжинэ.
- [pg_isolation](https://www.postgresql.org/docs/current/transaction-iso.html) — 13.2.1 Read Committed; 13.2.3 Serializable. ConcurrentUPDATE шинэ committed row-г хүлээх/дахин шалгах, snapshot/isolation ба whole-transaction retry-ийн ялгааг lab-д мөрдөнө; энэ audit runtime батлаагүй.
- [k6_model](https://grafana.com/docs/k6/latest/using-k6/scenarios/concepts/open-vs-closed/) — Closed Model; Drawbacks of using closed model; Open Model. Closed-worker arrival rate нь response удаашрахад буурч болно; load хэмжилтийн model-ийг тайланд нэрлэх хэрэгтэй. k6 заавал суулгах санал биш; source нь хэмжилтийн сонголтын үндэслэл.

## Бодитоор шалгасан хүрээ ба хязгаар

All52lesson files' substantive explanations, displayed code, guided/independent work, and18checkpoint bodies inspected in batches. Overlong tool output was followed by focused reads for central omitted C02/C04/C06/C12/C13/A04 ranges. SESSIONS: all time-policy introductions searched; full C07 and relevant C08/C11/A01 table rows inspected; not all18session files were read word for word. README/C06 and catalog were targeted sections, not full.

- No learner attempt, actual learning duration or retention observed; no causal inference from short length alone.
- All executable source repositories were not re-read beyond lesson code blocks and the selected README files; no tests/installs/runtime/browser/DB commands run.
- Few overlong batch outputs truncated repeated scaffolding/source metadata; full word-for-word byte coverage of every boilerplate line is not claimed.
- Fresh primary pages support conceptual relevance and implementation prerequisites, not a claim that an extra fixed number of hours/units is scientifically required.
- No new lessons, masterdocs, catalog, progress or memory writes made; only this audit pair.

52 хичээлийн жагсаалт,18checkpoint болон уншсан бусад файлын яг зам JSON-ийн `verificationScope.filesRead`-д бий. Энэ нь бүх52runtime example-ийг дахин ажиллуулсан, бүх18session файл үг бүрээр уншсан, суралцагч бүхнийг эзэмшсэн гэсэн claim биш. Өмнөх runtime тайланг шинэ туршилт гэж тооцоогүй.


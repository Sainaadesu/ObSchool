# Хичээлийн бэлтгэл ба шалгалтын бүртгэл

## 2026-11-12 — агуулгын аудитын 8 үндсэн нэмэлт бэлтгэгдсэн

Анхны 52 нэгжийн түүхэн бүртгэл доор хадгалагдсан. Одоо C/A үндсэн зам 18 модуль, **60 нэгж**, **247 суултын мөртэй**. Цагийг баримжаа болгож, C13/A04-ийн plan/checkpoint болон бүх SESSIONS-ийн шууд цагт багтаах хэллэгийг нийцүүлэв. Материал бэлэн байх нь learner mastery биш.

| Нэмэлт | Бодит бэлтгэл ба шалгалт |
| --- | --- |
| C06-04 | Хоёр PNG/SVG график, missing/0/unit шалгалт. 5 unittest; source statement 93.33%, branch 91.67%. Зохиогч/root хоёр PNG-г нүдээр, root Obsidian native дүрслэлийг шалгасан. |
| C07-04 | Нөхцөлт оношлогоо, CSS/cascade/box/layout, шаардлагатай хуучин JS тайлбарын mapping. Chromium320/1000px, overflow/focus/Tab. Бүх browser/assistive technology аудит биш. |
| C08-04 | Password→JWT→DB registry/revoke/throttle/owner. C11-тэй нэгдсэн required24 тест/0skip, үүнээс5 realDB, бодит Chromium auth/IP/deny; зургаан app source-ийн coverage доор. |
| C09-04 | Бодит Chromium URL/deep link/refresh/Back/Forward/filter/user-change. Хоёр UI runtime source-ийн line/statement/function/branch тус бүр≥80%; synthetic loader нь backend auth/DB нотолгоо биш. |
| C11-04 | User systemd/config/permission/journal/failure/restore гэсэн бүтэн заавар. Windows loopback fixture4 тест; **Linux/systemd runtime ажиллуулаагүй**. |
| C11-05 | Бодит FastAPI/PostgreSQL migration/limited role/HTTP/browser, DB-role outage503/live200/recovery200, шинэ DB restore. **Docker build/up/volume болон hosted CI runtime ажиллуулаагүй**; static config/required CI blueprint ба mock boundary regression тусдаа. |
| A01-04 | Бодит хоёр PG18.6 connection: race, atomic receipt, replay/conflict/rollback, actual40001/40P01 ба бүх transaction retry.14 тест; хоёр executable source137/137statement,29/30branch. |
| A04-04 |16 unittest, бодит bounded loopback HTTP raw хэмжилт.130/131statement,29/30branch; дөрвөн нэмэлт харьцуулсан run. Production SLA/DB restore батлаагүй. |

C08/C11-ийн зургаан app source371/382statement=97.12%,64/70branch=91.43%, нийлмэл96.24%; файл бүрийн statement/branch≥80%. Python function coverage тусдаа хэмжээгүй. Хамгаалалтын кейсийг aggregate хувиар орлуулаагүй. CI harness-ийн дараах archive/browser-env/libpq-routing өөрчлөлтөд12 тусдаа regression тестийг root давтан шалгасан; full24DB run-ийг source өөрчлөгдөөгүй байхад дэмий давтаагүй.

[P2 зохиогчийн нотолгоо](course-quality-review/implementation/core-p2.md) ба [review](course-quality-review/implementation/core-p2-review.json), [auth/operations](course-quality-review/implementation/core-security-operations.md) ба [review](course-quality-review/implementation/core-security-operations-review.md), [A01](course-quality-review/implementation/a01.md) ба [review](course-quality-review/implementation/a01-review.json), [A04](course-quality-review/implementation/a04.md)-өөс яг command/source/version/coverage/үлдсэн хилийг тулга.

Нэмэлтүүд SESSIONS/checkpoint/manifest/индекс ба Obsidian-ийн хоёр каталог/курсийн танилцуулгад орсон. Бүх номын сан **341 хичээл** болсон;34 өргөтгөсөн курсийн288 planned unit-ийг нэмсэнгүй. Dashboard140 тест pass; coverage line99.36%,branch94.32%,function97.65%. [Native шалгалт](course-quality-review/native-verification.md) нь Bases341 мөр, шинэ C06 хайлт/эх/хоёр зураг, шинэ CLOUD08 холбоосыг баталсан; production reader convenience state болон learner forms-д бичээгүй.

[Аудит](course-quality-review/AUDIT.md) · [Нөхөх төлөвлөгөө](course-quality-review/PLAN.md) · [Яг явц](course-quality-review/BACKLOG.md). PROGRESS/PersonalREADING анхны байтаараа хадгалагдсан. Доорх хуучин шалгалтыг шинэ runtime/live орчны баталгаа болгохгүй.

## Одоогийн төлөв

**2026-11-06: ROADMAP 2.0-ийн C00–C13/A01–A04 замын материал бэлтгэл дууссан.** 52 нэгж, 18 модулийн CHECKPOINT, 18 examples README, ажиллуулах жишээ ба шалгалт бий. [INDEX](INDEX.md)-ээс бүх нэгжийг нээнэ; [README](README.md)-ээс эхлэх аргыг харна. ROADMAP дахь өөр сонголт чиглэлүүдийн бүх тусгай курс энэ 52 нэгжид орохгүй.

Материал нь дарааллаар зааж, өөрөө оролдож эхлэхэд бэлэн. Доорх локал шалгалтын хүрээ нь public deployment, бүх орчин эсвэл алдаагүй бүх систем гэсэн баталгаа биш. Суралцагч нэгж үзсэн, ажил хийсэн, чадвар эзэмшсэн гэж бүртгээгүй. Шинэ ZIP бэлтгээгүй.

## 2026-11-07 — суулт, цэвэр орчин, нэгтгэсэн жишээ

| Нэмсэн ажил | Бодит үр дүн |
|---|---|
| 18 SESSIONS.md | 52 нэгжийн212 суултын мөр: яг унших гарчгийн хил, нэг жижиг ажил, зогсох шалгуур |
| Дадлага ба давтлага | 104 сэргээн санах/өөр нөхцөлд хэрэглэх prompt,52 гурван шаттай hint,18 хоосон ажиглалтын загвар; суралцагчийн хариу/огноо/цаг зохиогоогүй |
| Тууштай холбоос | Нэгж бүрээс өөрийн session хэсэг рүү яг1 холбоос; manifest/index-д mapping; missing/duplicate ID/link-ийн regression нэмсэн |
| Цэвэр Python | Шинэ venv, C08/bridge-ийн pinned lock graph суулгалт, pip check pass; global package өөрчлөөгүй |
| Цэвэр C09 | Source-only хавтас → шинэ install125 package → npm ci → build/14 тест/2 Chromium E2E pass; lock хадгалсан |
| C09-ийн одоогийн dependency | Хуучин junction-ийг тусад нь хадгалж, цэвэр суулгалтын өөрийн directory-гоор сольсон; legacy React hash өөрчлөгдөөгүй. Шилжүүлсний дараа14 тест/build pass |
| Шинэ SCRAM PostgreSQL | Шинэ QA datadir55443, limited role, wrong-password rejection,5 C05 SQL script +custom dump/restore pass; student datadir ашиглаагүй |
| [Багшийн өнгийн жишээ](examples/bridge_demo/README.md) | React → FastAPI → PostgreSQL → owner authorization, persistent revoke. Backend22 тест, үүнээс4 real PostgreSQL; frontend26 тест;2 real browser E2E pass |

Нэгтгэсэн жишээний бүх6 executable Python source:187/200 statement=93.5%,34/42 branch=80.95%, нийлмэл91.32% ([тайлан](examples/bridge_demo/backend/coverage-results.json)). Бүх5 frontend src:73/73 statement,60/60 branch,27/27 function,68/68 line=100%. CLI/startup/pool failure-ийн зарим Python зам үлдсэн; source-ийг нууж хасаагүй.

Бодит browser шалгалт хоёр context-ийн owner тусгаарлалт, save/reload/re-enter, бусдын мөр404, forged owner422, logout/replay401, B-ийн session хэвээрийг шалгасан. Intercepted network failure нь тусдаа кейс; DB өөрөө тасарсан тест биш. DB guard-ийн hostaddr/service/environment routing override алдааг RED→GREEN-ээр хаасан. Cookie дотор valid token өгсөн ч auth болдоггүйг шалгасан. QA target нь зөвхөн loopback8290/8291; remote URL-ийн credential boundary regression pass.

Нийтэд өгсөн `npm run test:e2e` нь байнгын Node redacting runner ашиглана. Түүний credential/env/artifact/output/deadline хамгаалалт ба target guard-ийн8 Node тест pass; token давхцсан/хэсэглэсэн output-ийг ч шалгасан. Public command-аар шинэ session-тай бодит2 E2E3.9секунд, exit0, runtime token output hit0. Энэ QA tooling нь product src-ийн coverage-д ороогүй, өөрийн Node regression шалгалттай. Timeout болсон өөрийн child PID үнэхээр terminal болсныг тусдаа шалгасан.

Native Windows console password prompt-ийг pipe-ээр автоматжуулах оролдлого timeout болсон; pass гэж нэрлээгүй. Амжилттай fresh QA нь temporary `--pwfile`, Psycopg role-password setup, жинхэнэ SCRAM authentication хэрэглэсэн. C05 README secure PowerShell prompt→temporary pwfile→cleanup хувилбартай; хүн удирдсан prompt/clipboard flow-г автомат E2E баталсан гэж үзэхгүй.

Нууцгүй [environment_checks.json](environment_checks.json) нь суулгалт/lock/runtime хүрээг хадгална. Хоёр-terminal workflow-д operator token env чөлөөтэй хэвээр, API terminal DB env-ээ тусад нь авна. Backend тест demo session-уудыг renew хийдэг тул дараагийн UI/E2E-ийн өмнө шинэ env A/B + `seed.py --renew` алхам зааварт бий. Preferences reset хийхгүй.

Эцэст нь QA synthetic session-уудыг revoke хийж, test-* мөр үлдээгүйг шалгасан. Өөрийн API8290 ба PostgreSQL55443 зогссон;8179/8290/8291/55443 дээр өөрийн listener үлдээгүй. Түр plaintext credential-ийн3 файлыг устгасан. Өмнөх datadir/backup ба legacy dependency-ийн нөөц холбоосыг устгаагүй; үндсэн service, student data-д хүрээгүй. Өөрийн284 source/doc/dist/report файлд runtime credential literal hit0.

**Хувьчилсан тохируулгын бэлтгэл бэлэн, бодит суралцах туршилт хараахан хийгдээгүй.** Суралцагчийн код/тайлбар/минут/эхний гацсан алхам ирэхэд хоосон ажиглалтын загвар → нэг тодорхой засвар → өөр оролтын баталгаа гэсэн дарааллаар тохируулна. Root PROGRESS-ийн18 модуль `not_started` хэвээр.

**2026-11-06-ны үргэлжилсэн сайжруулалт:** бүх52 нэгж,18 checkpoint-ийг тайлбарын холбоо, ROADMAP-ийн амласан ажил, бодит код/командтай дахин тулгасан. C00-д мэдэхгүй зүйлээ тогтоогоод суурийн хичээлд шилжих, binary search-ийн байрлал/утга, pandas-ийн мөр/багана, API model/transaction/CORS-ийн гүүрийг тодруулсан. W1-ийн буруу огноо, W2-ийн хоёр график, identity хэрэглэсэн/хэрэглээгүй schema-ийн restore шалгуурыг нийцүүлсэн. Өөрчилсөн тайлбар, кодод тусдаа review хийсэн; шалгаагүй хүрээг доор хэвээр ялгасан.

Кодын бодит regression: C04-ийн inherited HTTP proxy localhost жишээг timeout болгодог; C12 давхардсан JSON key/зөвхөн зайтай reason хүлээн авдаг; A04 буруу numeric хэмжилтээр p95 гаргаж болдог байв. Эдгээрийг эхлээд унасан тестээр үзүүлж зассан. C09-ийн шинэ quote snippet-д бүхэл эерэг amount-ийн runtime validation нэмсэн. Learner-ийн W1–W6 бүтээлийг урьдчилан шийдээгүй.

## Агуулгын хяналт

- Нэгж бүрд бодит асуудал, оролт/үйлдэл/гаралт, учир ба кодын тайлбар, тусламжтай дадлага, шийдээгүй бие даасан ажил, өөрийгөө шалгах асуулт, эхийн хэсэг/URL/шалгасан огноо/өөрчилсөн жишээ/ажиллуулсан хүрээ бий. Эхийн шалгалтын огноо нь тухайн нэгжид бичсэн 2026-11-05 эсвэл 2026-11-06; сурах үед хувилбар мэдрэмтгий хэсгийг дахин нээнэ.
- Модуль хооронд prerequisite, ROADMAP-ийн сэдэв, дадлагын хүрээ, checkpoint-ийн нотолгоо таарч буйг хянасан. W1–W6 нь суралцагчийн хийх ажил; багшийн fixture, simulation, тусдаа жишээг бэлэн бүтээлтэй адилтгаагүй.
- Давхар хяналтаар эхлэх цэг, Python-first зам, JS оношлогооны зорилго, ахисан жишээний бодит хязгаар зөрөөгүй. Суурь/ахисан тайлбар ба тооцооны сонгосон хэсгийг гараар дахин уншсан; автомат syntax шалгалтыг педагогикийн баталгаа гэж нэрлээгүй.
- Зассан бодит асуудлуудад PostgreSQL port/role-ийн зөрүү, API-ийн optional return type, HTTP error response-ийн хаалт, localhost proxy-ийн нөлөө, бүх frontend source-ийн coverage орсон. Эцсийн review-д суралцаж эхлэхэд саад болох ноцтой зөрчил илрээгүй.

## Бодитоор шалгасан хүрээ

| Модуль | Нэгж | Бодит шалгалт ба үр дүн |
|---|---:|---|
| C00 | 1 | Node-ийн `double(3)` жишээ 6; оношлох ажлын шийдлийг хийж өгөөгүй |
| C01–C06 | 18 | 45 unittest method +6 pytest case pass; C04-ийн proxy regression орсон. 16 executable Python файл, CLI оролттойгоо 366/366 statement, 116/116 branch буюу100%. PostgreSQL шалгалт доор тусдаа |
| C07 | 3 | Node parser 2 тест pass; strict TypeScript compile pass; Node-ийн TypeScript ажиллуулалт pass. Бүх viewport/keyboard/HTTP төлөвийг бүрэн автоматжаагүй |
| C08 | 3 | API/token/DB-driver contract/CLI 10 pass; URL-гүй real-DB 1 skip. Өмнө тусгаарласан PostgreSQL дээр rollback 1 pass. Бүх 3 executable source 51/51 statement, 6/6 branch |
| C09 | 3 | Typecheck ба Vite build pass; component/app/entry 14 pass; Chromium 2 E2E pass. Бүх өөрийн src: statement49/49, line34/34, function18/18=100%; branch23/24=95.83% |
| C10 | 3 | 9 pytest pass; policy ба secure API-ийн statement/branch100%. No-auth, өөр owner, forged owner, expiry/logout replay, invalid input кейсүүд орсон |
| C11 | 3 | Бодит localhost HTTP200/503/404 ба cleanup/proxy regression 5 тест pass; statement84/91=92.31%, branch13/16=81.25%, нийлмэл coverage90.65%. Compose config pass; dump/restore доор |
| C12 | 3 | Offline schema/budget/retry/CLI, duplicate JSON key, blank reason 14 тест pass; statement54/56=96.43%, branch20/22=90.91%; нийлмэл94.87% |
| C13 | 3 | Portfolio/evidence audit 4 тест pass; statement/branch100% |
| A01 | 3 | Query cost, concurrency schedule, bounded retry simulation 7 тест pass; statement/branch100% |
| A02 | 3 | CSV adapter, SQLite transaction/checkpoint/replay/rollback 12 тест pass; statement/branch100% |
| A03 | 3 | Offline retrieval, permission/source contract, public-fixture guard 9 тест pass; statement/branch100% |
| A04 | 3 | Synthetic metric/latency/report ба invalid numeric/config boundary 9 тест pass; statement27/27, branch10/10=100% |

Coverage нь тухайн жишээний executable source; тест, dependency, үүссэн файл ороогүй. CLI/entry/loader-ийг зориуд хасаж хувийг өсгөөгүй. C11-ийн startup timeout/эвдэрсэн handshake/kill fallback, C12-ийн зарим алдааны зам хэмжилтэд үлдсэн. C12/C13/A01–A04 нийлээд55 тест pass. Хувь өндөр байх нь permission/data-integrity-ийн зайлшгүй кейс эсвэл суралцагчийн эзэмшлийг орлохгүй.

Тайлангууд: [C01–C06](examples/C01/coverage-results.json), [C08](examples/C08/coverage-results.json), [C09](examples/C09/coverage/coverage-summary.json), [C10](examples/C10/coverage.json), [C11](examples/C11/coverage-results.json), [C12](examples/C12/coverage-results.json), [C13](examples/C13/coverage-results.json), [A01](examples/A01/coverage-results.json), [A02](examples/A02/coverage-results.json), [A03](examples/A03/coverage-results.json), [A04](examples/A04/coverage-results.json). Эдгээр нь бэлтгэлийн snapshot; код өөрчлөгдвөл тухайн модулийн тестийг дахин ажиллуулна.

### PostgreSQL-ийн тусдаа бодит нотолгоо

PostgreSQL18.6 дээр өмнөх сангаас тусдаа QA cluster, loopback **55439**, limited `lesson_student` role хэрэглэсэн. C05-ийн SQL/parameter binding/migration ба шинэ санд dump/restore pass: fixture3 мөр, нийлбэр5, CHECK/UNIQUE хадгалагдсан. `examples/C05/backup-demo.dump` SHA-256 нь `A3407D2B622668BD971CAFA7B6A5F75A616C24407E884A9DB6A1D7591695C749`.

C08 schema/demo pass: pages2, same_resultTrue, conflict_rejectedTrue; буруу хоёр дахь insert-ийн rollback тест pass. C11-ийн шинэ `course_c08_restore`-д source-ийн1 мөр/pages2, мөрийн hash, CHECK/NOT NULL/PK/UNIQUE, identity5/true таарсан. QA server-ийг зогсоосон; үндсэн сан reset хийгээгүй.

Суралцагчийн [C05 setup](examples/C05/README.md) нь **өөр 55441 порт**, SCRAM password, `course_admin` ба limited role-той шинэ `practice/C05/pgdata` орчин. Анхны55439 QA нь password-prompt bootstrap-ийн нотолгоо байгаагүй. Nov7-ийн шинэ55443 QA нь дээр ялгасан автомат pwfile/SCRAM хувилбарыг баталсан; student55441 болон хүний native console prompt-ийг ажиллуулсан болгож үзэхгүй. C08/C11-ийн алхмыг student setup-тай нийцүүлсэн.

### Browser, dependency ба ажиллагаа

Python3.14.3, Node24.13.1, npm11.8.0 дээр шалгасан. Python dependency нь тусдаа virtual environment-д; C08-ийн lock ба pip check цэвэр. C09 анхны бэлтгэлд M10 junction хэрэглэсэн; Nov7-нд өөрийн цэвэр dependency ба lock-той болсон. Хуучин dependency-г өөрчлөөгүй; шинэ `npm ci` заавар [C09 README](examples/C09/README.md)-д бий.

C09-ийн автомат child-server teardown энэ Windows QA-д саатсан. Config-ийг тусдаа terminal-ийн server ашиглахаар хялбарчилсны дараа 2 Chromium тест **3.6 секунд**, exit0; өөрийн dev server-ийг зогсоосон. Заахдаа README-ийн хоёр-terminal алхмыг дагана. Байгаа танихгүй process-ийг kill хийхгүй.

Дараагийн засварын CORS гүүрийг тусад нь шалгасан: C08-ийн бодит quote API дээр хичээлийн middleware wrapper + Vite page + Chromium145.0.7632.6. 127.0.0.1:8179 origin-оос amount200; localhost:8179 origin-оос browser CORS татгалзалт. Хичээлийн яг requestQuote snippet нь interception-оор өгсөн5 буруу amount-ийг reject хийсэн; эдгээр нь API өөрөө буруу хариулсан нотолгоо биш. ASGI шалгалт мөн allowed OPTIONS/POST, wrong-origin OPTIONS400 ба шууд POST-д CORS header байхгүйг ялгасан. Энэ нэмэлт шалгалт нь W3-ийн auth/DB E2E биш. QA browser/server-үүд зогссон; Chrome шаардаж ажиллаагүй MCP холбогчийн оронд байгаа local Playwright Chromium-ийг ашигласан.

Docker Compose config батлагдсан; Docker Linux engine pipe байгаагүй тул container build/up/restart/volume runtime хийгээгүй. Linux/systemd, public DNS/TLS/reverse proxy, hosted CI/cloud, төлбөртэй/live AI provider, бодит олон worker/PG concurrency, жинхэнэ HTTP load/incident ажиллуулаагүй. CI файл нь template; PostgreSQL service/URL-гүй job-ийн real-DB test skip-ийг ногоон DB gate гэж үзэхгүй.

AI labels нь зохиомол, human_reviewed=False. C12-ийн baseline20/24 нь модель үнэлсэн дүн биш. A03-ийн public fixture нь нууц held-out биш; guard-ийн татгалзлыг шалгасан. A01-ийн schedule ба A04-ийн latency нь simulation; A02 нь бүтэн batch transaction, mid-stream resume хэрэгжүүлсэн гэсэн үг биш. RAM token revocation нь production/multiworker store биш.

## Бүтцийн эцсийн шалгалт

```powershell
& C:\Python314\python.exe -X utf8 learning/tools/verify_course.py --json learning/verification.json
& C:\Python314\python.exe -m unittest discover -s learning/tools -p 'test_*.py' -v
```

[verification.json](verification.json) нь52/52 ID,18 модуль, бүх session mapping, Markdown холбоос, Python/plain-JS syntax-ийн одоогийн тоо/алдааг харуулна. Session план алга/давхардсан, manifest эсвэл хичээлийн холбоос буруу бол ногоон гэж үзэхгүй. Структурын checker-ийн17 regression тест pass, [нийлмэл coverage95%](tools/coverage-results.json). PowerShell fenced command-уудыг мөн тусдаа native parser-аар шалгасан; яг тоо/дүн нь environment_checks-д бий. Checker нь dependency суулгахгүй, суралцагчийн ажлыг ажиллуулахгүй; TS/JSX build, бүх runtime эсвэл педагогикийн чанарыг syntax тайлан дангаараа батлахгүй.

## Дараагийн бодит алхам

[C00-01-ийн ажил1](lessons/C00/C00-01.md)-ээс эхэлнэ. Нэг удаа нэг ажил: суралцагчийн код/тайлбар/бодит гаралтыг үзээд тусламжийн хэмжээг PROGRESS-д бүртгэнэ. Аль хэдийн мэддэгийг өөрчилсөн ажлаар баталбал товчилно. Бүх материалыг дахин нэг дор уншуулах, бүх dependency суулгах шаардлагагүй.

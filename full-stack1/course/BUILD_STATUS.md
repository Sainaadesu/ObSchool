# Материалын бэлтгэл

2026-10-30. **Бэлтгэл дууссан:** төлөвлөгөөний D00, 72 хичээлийн нэгж, 12 модулийн CHECKPOINT, заасан жишээ ба ажиллуулах README-үүд. Доорх гүйцэтгэлийн нотолгоо нь яг нэрлэсэн хүрээнд хамаарна.

Энэ бол **материал бэлтгэж буй ажлын** бүртгэл. Суралцагчийн ахиц `../PROGRESS.md`-д тусдаа байна. Материалын файл бэлэн болсноор суралцагч үзсэн/тэнцсэн гэж тооцохгүй.

| Хэсэг | Нэгж | Төлөв |
|---|---:|---|
| D00 | 1 | ажлын багц бичигдсэн; суралцагч оролдоогүй |
| M01 | 4 | хичээл/checkpoint бэлэн; HTTP/browser/Git жишээ шалгасан |
| M02 | 7 | хичээл/checkpoint бэлэн; unit/lint/format/coverage/debugger шалгасан |
| M03 | 6 | хичээл/checkpoint бэлэн; browser example, race/cancel шалгасан |
| M04 | 5 | хичээл/checkpoint бэлэн; typecheck/build/4 runtime test/demo шалгасан |
| M05 | 7 | хичээл/checkpoint бэлэн; typecheck/13test/build/browser шалгасан |
| M06 | 6 | хичээл/checkpoint бэлэн; API16test/startup/restart шалгасан |
| M07 | 7 | хичээл/checkpoint бэлэн; бодит PostgreSQL9group/concurrency/EXPLAIN шалгасан |
| M08 | 5 | хичээл/checkpoint бэлэн; typecheck/9test/build/Chromium; URL state-ийн regression ба security хөндлөн хяналт баталсан |
| M09 | 7 | хичээл/checkpoint бэлэн; PostgreSQL/HTTP19test/browser/coverage/audit шалгасан |
| M10 | 6 | хичээл/checkpoint бэлэн; unit/component6test, realAPI3test, Chromium2test, build/CI static шалгасан |
| M11 | 5 | хичээл/checkpoint бэлэн; бодит dump/restore, localTLS/proxy/shutdown/rollback/guards шалгасан |
| M12 | 7 | хичээл/checkpoint бэлэн; зорилго/хамрах хүрээ/бие даасан чадвар/төгсөх gate-ийн хөндлөн хяналт хийсэн |

Суралцагчийн дараагийн алхам: [D00](lessons/D00.md)-оор эхлэх түвшнээ тогтоох. Материал бэлтгэх, structural шалгах, код ажиллуулах, суралцагч бие даан эзэмших нь өөр өөр нотолгоо. Weekly лимитийн бодит үлдэгдэл энэ хэрэгслээр харагдаагүй; түүнийг дуусгасан эсвэл хэдэн хувь үлдсэн гэж таамаглаагүй.

## Одоогийн гүйцэтгэлийн нотолгоо

- M01: Node HTTP smoke; Playwright1.58.2 Chromium-д semantic form, keyboard/focus, 320/768/1280 өргөн; 320/1280 screenshot-ийг харсан. Тусгаарласан TEMP Git repo/local bare remote/clone дасгал. Жинхэнэ 200% zoom, screen reader, public GitHub auth-ийг шалгаагүй.
- M04: Node24.13.1, TS6.0.3, Zod4.6.7; `npm.cmd run verify` PASS. `node --test --experimental-test-coverage --test-coverage-include=dist/core.js --test-coverage-lines=80 --test-coverage-branches=80 --test-coverage-functions=80 test/core.test.mjs` PASS: 4 test; core.js line/branch/function тус бүр 100%. Scope нь зөвхөн заасан жижиг core, бүтэн суралцагчийн апп биш. M04-ийн read-only хяналтаар ноцтой алдаа олдоогүй; PowerShell командуудыг npm.cmd болгож нийцүүлсэн.
- M02: fresh npm ci, 11tests/2files PASS; src4 файл statement44/44, branch27/27, function18/18, line39/39. Functional RED fixture1failed→GREEN11passed; lint/format/6demo smoke; Node CLI debugger-ийн call stack/false утга. Root01/03 тайлбарыг уншсан; M03-д хийсэн хөндлөн review-ээр хоёр үгийн засвар орсон.
- M03: 8group real Chromium PASS; exact integration/e2e script PASS; event loop A/B/C/D. Numeric Task ID, safe DOM, keyboard/form, corrupt storage, HTTP/error shape, cancel/race/abort-disabled stale response guard. M02 зохиогч хөндлөн уншаад ноцтой асуудал олоогүй; M03 зохиогч M01-ийг мөн хянасан.
- M05: React19.3.1, Router8.5.1, Vite8.3.5; typecheck/13component/runtime tests/build PASS. Whitespace form-ийн 2functional RED→GREEN; Task нэрийн 1/80/81 заагийг дараа нь нийцүүлэн шалгасан. Chromium dev болон production preview: form/focus/shared/fetch5states/race, 320/768/1280 overflow, URL/back/not-found/direct refresh; pageerror0. Screen reader/real200%zoom/public deploy шалгаагүй.
- M07: PostgreSQL18.6, pg8.16.3 isolated127.0.0.1:55437;9group PASS: migrations/constraints/ownerFK/parameterized input/rollback/joins/NULL/dates/unsafe oversell/atomic update/serialization retry/deadlock rollback. EXPLAIN50,000 локал мөрийн хэмжилт хийсэн; нийтлэг performance амлалт биш. Existing5432 санг өөрчлөөгүй.
- M08: typecheck/build/6test PASS: HTTP/realSQL/rollback/TEMPmigration ба 2no-network guards. Chromium realDB/proxy/loading/pagination/refresh/back/empty/HTTP500/schema error PASS. Browser bundle-д course DB username/envkey байхгүй. API slice нь зориуд read-only, fixed fixture owner нь authentication биш. Public HTTPS/P2 mastery батлаагүй.
- M09: PostgreSQL-backed session factory-ийн 19Node test PASS; Chromium transport signup/login/create/literalXSS/logout/HttpOnly/two-actor GET/PATCH/DELETE404/320px/pageerror0 PASS. Core5 модульд line96.43%, branch87.32%, function94.55%; файл бүр 80%+. Node statement metric гаргаагүй; startup entry glue энэ coverage-д ороогүй. Dependency audit тухайн lockfile-д 0. Production cookie нь proxy simulation; бодит public TLS биш.
- M10: fresh npm ci,6unit/component tests/2files;4source-module statement41/41, branch25/25, function19/19, line33/33. RealDB/auth API3test ба shuffled42run3test PASS; realChromium2E2E PASS. Lint/strictTS/build/CI YAML contract PASS. Санаатай буруу heading fixture1failed/exit1, trace/screenshot/error-context-оор оношилсон; normal suite-д ороогүй. Snapshot-index/TTL-ийн зөв үр дүн ба хуучралтыг шалгаж, хэмжилтийн sample хадгалсан. Live GitHub CI/Docker service job ажиллуулаагүй.
- M11: no-network target/env guards; pg_dump custom archive+hash→өөр ownedDB actualrestore2row/sessionexpiry/constraint/identity; codevariantv1→v2→v1 нь data-г устгаагүй. Local explicitCA/hostname TLS, same-origin proxy, readiness503, requestID/redactedlog, in-flight shutdown зэрэг 5opsgroup PASS. Docker engine ажиллаагүй тул container build/run батлаагүй; Caddy/publicprovider/DNS/HTTPS нь суралцагчийн бодит ажлын gate.
- M12:04–07/checkpoint-ийн хөндлөн review хийсэн. CI gate-ийг тодруулж current-commit actualgreenrun URL/log шаардсан; local-only бол pending. M09-ийн focused semantic review-д login/logout/expiry ledger, owner, versionrevoke, passwordprofile-ийн шинэ blocker илрээгүй. Эдгээр нь бүрэн production security audit гэсэн баталгаа биш.

## Хяналтаар зассан материаллаг асуудал

1. URL query болон ambient PG* утгаар fixture connection target/options солигдох боломжийг M07–M11-ийн холбогдох helper-үүдэд хаасан. Raw URI-г driver-д дамжуулахын оронд fixed config шинээр байгуулж, no-network regression болон бодит scopedSQL шалгалтуудыг хийсэн. Өөр/үндсэн 5432 сан руу холбогдоогүй.
2. Already-authenticated login-ийн хуучин SID stale save-аар сэргээхэд /me200 гарсан functionalRED-ийг баталсан. Login rotation-оос өмнө SID ledger revoke нэмээд хуучин cookie401, шинэ cookie200 гэсэн regression GREEN болсон.
3. Task нэрийн дүрмийг M03/M04/M05/M06/M07/M09-д 1–80 болгож нийцүүлсэн. JS UTF-16 length ба PostgreSQL char_length-ийн Unicode codepoint тоолол яг ижил бишийг тайлбарласан; visible-grapheme counter гэж амлаагүй.
4. Pending UI-ийн шууд count assertion-ийг нөхцөл биелтэл хүлээдэг web-first assertion болгосон; бусад жишээний өөрчлөгдөх огноо/хувилбар/fixture target-ийн хүрээг тодруулсан.

## Материалын бүрэн байдал ба шалгаагүй хүрээ

Анхны бэлтгэлийн structural аудит PASS: 72/72 ID, D00, 12/12 checkpoint; 104 Markdown файл, 329 локал холбоос; эвдэрсэн холбоос/UTF-8/code fence илрээгүй. Тэр үеийн хичээл бүр 629–1379 орчим prose үгтэй (кодын блок хассан whitespace тоолол); гарчиг төдий outline биш. Энэ тоолол нь тайлбарын агуулгын хөндлөн хяналтыг орлохгүй. Дараах хоёр дахь хяналтын засвар, шалгалт нь энэ анхны бүртгэлийн нэмэлт юм.

Гүйцэтгэлийн дараа owned 55437 course cluster-ийг marker-тай stop script-ээр зогсоосон: pg_isready 55437 no response; өмнөх 5432 accepting хэвээр. DB data/config нь дахин эхлүүлэхэд хадгалагдсан, primary санг reset/delete хийгээгүй. Source-only ZIP-д dependency/cache/DB data/log/secret/private TLS key/generated diagnostic traces оруулахгүй.

72 ID нь FULLSTACK_PLAN-ийн дараалалтай нэг нэгээрээ таарна. D00 болон 12checkpoint тусдаа. Локал холбоос, UTF-8, code fence, файл/хэсгийн бүртгэлийг structural аргаар шалгана; энэ нь тайлбарыг ойлгосон эсвэл runtime-ийн бүх нөхцөл зөв гэсэн баталгаа биш. Тайлангийн нарийн command/scope нь module бүрийн examples README-д бий.

Зохиогчид public hosting/DNS, live GitHub CI, Docker engine execution, бүх browser/OS, screen reader/жинхэнэ 200%zoom, бодит recovery/email/MFA, өндөр ачаалал/олон replica-г бүхэлд нь туршаагүй. Эдгээрийн хичээл, дасгал, шаардлагатай нотолгоог материалд ялгаж бичсэн. Суралцагчийн P1/P2/P3, бие даасан өөрчлөлт/bug, хугацааны зайтай давталт хараахан хийгдээгүй; PROGRESS-г автоматаар ахиулаагүй.

## Хоёр дахь уншлага ба сайжруулалт · 2026-10-30

72 хичээл, 12 checkpoint, холбогдох example README-үүдийг бүтнээр дахин уншиж prerequisite, жишээний эхлэх нөхцөл, бие даах ажил руу шилжих алхмыг хянав. Төлөвлөгөөний 72 ID, дараалал, стек, төгсөх шалгуур хэвээр. Дараах тодорхой саадыг зассан:

- M02-01: хараахан заагаагүй `if` шаарддаг ажлыг тухайн нэгжийн утга/boolean шалгалтаар гүйцэтгэж болох болгосон.
- M03-06: өөрийн P1-ийн Playwright dependency, package/lockfile, test scaffold, хоёр terminal-ийн хавтас/baseURL/командыг тодорхойлсон. UI-ийн бие даасан тестийн шийдлийг өгөөгүй; scaffold нь шалгалт бичтэл зориуд TODO алдаатай дуусна.
- M03/M04: PowerShell-д хуулж ажиллуулах `npm.cmd` болон M04 README-ийн эхлэх хавтсыг нийцүүлсэн.
- M06-03: POST-ийн дараа seed-only хүлээлт хэрэглэсэн pagination дасгалд restart-ийн нөхцөл, restart хийгээгүй үеийн зөв үр дүнг ялгасан.
- M07-01/02/04: SQL schema-г хүснэгтийн нэртэй орон зай гэж бодит `public.tasks`-аар тайлбарласан; хоосон test DB-г reset хийхгүй бэлтгэх, тусдаа schema үүсгэх зам нэмсэн. CLI командууд одоо байгаа environment helper-ийг хэрэглэж, дуусахад өмнөх утгыг сэргээнэ. [PostgreSQL libpq environment](https://www.postgresql.org/docs/18/libpq-envars.html) ба [connection parameters](https://www.postgresql.org/docs/18/libpq-connect.html#LIBPQ-PARAMKEYWORDS)-ийн ялгааг давхар тулгасан.
- M08: `limit=1` байхад offset-ийг 2-оор нэмдэг, хайлт дээр done/sort алга болдог алдааг зассан. Хуудасны алхам нь response-ийн limit, хайлт нь одоогийн URL-ийн хуулбарыг хэрэглэнэ.
- M10-05: cache юуг хадгалж, ямар давтан тооцоог алгасаж байгааг miss → тооцоолох → хадгалах → hit → expiry/invalidate гэсэн Task-count жишээгээр байгуулсан; цагийн нэгж ms тодорхой.
- M11: Docker flag/host–container port/lifecycle-ийг тайлбарласан. Deployment-ийн дарааллыг бэлтгэл (02) → өөрийн P2-ийн readiness (03) → restore/rollback (04) → public release/smoke (05) болгож тодруулсан; public HTTPS-ийн эцсийн gate хэвээр.
- Ерөнхий индекс, AI багш, материал бэлтгэх зааварт суралцах дараалал, бүх жишээний шууд холбоос, хэсэгчилсэн жишээ ба өөрийн төслийн ялгаа, давтагдах тайлбарын алдааг хянах аргыг нэмсэн.

**Энэ засварын бодит шалгалт:** M08 functional RED нь Node-ийн 3 шалгалт ба Chromium-ийн limit1 кейс дээр гарсан; GREEN нь `verify` 9 тест/typecheck/build, controlled HTTP fixture-тэй Chromium URL/history/filter regression, өмнөх жинхэнэ DB/Chromium suite. Шинэ `src/query-state.ts`-ийн 3 unit test дээр line/branch/function тус бүр 100%, ≥80 босго PASS; зөвхөн тэр хоёр pure function-ийн scope, нийт UI/P2 coverage гэж тайлагнаагүй. Хараат бус code/security review-д энэ өөрчлөлтийн blocker илрээгүй.

M06-ийн бодит HTTP smoke нь seed total1/empty → POST23 → total2/id23 → шинэ app instance total1/empty гэдгийг баталсан. M07-ийн canonical test target дээр prepare, 4 seed мөр, schema/qualified-table probe ажилласан; probe-ийг transaction дотор rollback хийсэн, public fixture reset хийгээгүй. Dummy PGHOSTADDR/PGOPTIONS утгыг wrapper цэвэрлэж, дараа нь сэргээснийг шалгасан.

M03-ийн тусдаа түр P1-like package-д exact Playwright1.58.2 install ба lockfile-аас offline ci PASS. Markdown scaffold-ийг бодит Chromium/custom-root server дээр TODO exit1, зөвхөн setup шалгасан жижиг fixture дээр exit0 гэж баталсан. Browser-ийн шинэ download гүйцэд батлаагүй; суусан Chromium дээр ажилласан. M04-ийн root → module → typecheck, M10-ийн шинэ cache snippet-ийн бодит `0 1 → 0 1 → 0 2 → 1 3` гаралт PASS. Эдгээр нь суралцагчийн P1 эсвэл бие даасан шалгалтын гүйцэтгэл биш.

Дахин хийсэн structural аудит PASS: төлөвлөгөө/индекс/файлын 72 ID нэг нэгээрээ таарсан; D00, 12 checkpoint, 104 Markdown баримт, багц доторх 355 локал холбоос зөв; UTF-8/code fence/800 мөрийн хязгаар зөрчөөгүй. Төлөвлөгөө, эх сурвалжийн бүртгэл, суралцагчийн PROGRESS өөрчлөгдөөгүй. Source-only багц 321 файлтай; dependency/cache/DB data/generated trace/нууц оруулаагүй.

Шалгалтын дараа demo/test тус бүрийн 4 Task мөрийн SHA-256 эхний snapshot-тай таарч, бусад DB connection 0 байсныг баталсан. Дараа нь marker-тай өөрийн 55437 cluster-ийг зогсоосон; 55437 no response, өмнөх 5432 accepting хэвээр. Курсийн DB data/config хадгалагдсан; суралцагч README-ээр дахин асааж болно.

## Бие даан ойлголтоо тулгах сайжруулалт · 2026-10-30

Токен хэмнэхийн тулд өмнөх бүтэн runtime шалгалтыг давтахгүй, хариугаа тулгаж учрыг нь ойлгох боломжийг нөхөв. M01-01, M02-03, M03-04, M04-04, M05-05, M06-03, M07-05, M08-02, M09-04, M10-01, M11-04, M12-07 гэсэн 12 гол нэгжид өмнөх self-check-ийн учрыг тайлбарлах нээгддэг хэсэг нэмсэн. M12-ийн хувийн асуултад хийсэн ажлыг нь зохиогоогүй, нотолгоогоо тулгах арга өгсөн. Course индексэд гацсан шинж → нөхөх нэгжийн 12 мөртэй хүснэгт, AI багш/зохиогчийн зааварт тайлбар үзсэн ба бие даасан чадварын ялгааг хэрэглэх дүрэм нэмсэн.

Бодит шалгалт: Node24.13.1 дээр object identity/shallow copy, pagination offset1/9 ба total3, хүчинтэй JSON боловч буруу Task, existing M04 schema-гийн safeParse/parse, generic-ийн first/empty, 8/10=80%, existing M03 event loop-ийн A/B/C/D гаралтыг assert хийж батлав. React effect cleanup, PostgreSQL18 isolation, Zod basic parsing, OWASP request бүрийн authorization-ийг тухайн албан ёсны эхтэй дахин тулгасан; холбоос нь холбогдох хичээлд бий. Хараат бус уншлагын хяналт 12 тайлбар ба нөхөх хүснэгтэд blocker олоогүй.

Энэ удаа аппын source/dependency/lockfile, төлөвлөгөө, checkpoint requirement, суралцагчийн PROGRESS өөрчлөгдөөгүй. Шинэ DB/server асаагаагүй, бүх browser/DB suite-ийг дахин ажиллуулсан гэж тайлагнаагүй. Шинэ тайлбарын тоо, холбоос, багцын байтыг дахин шалгаж source-only ZIP-ийг шинэчилсэн. Суралцагч хариуг уншсан нь independent/retained нотолгоо болохгүй.

## Root орчин ба ажилд бэлтгэх зам · 2026-11-05

Өнөөгийн хүсэлттэй тулгасан хяналтаар үндсэн 72 хичээл бэлэн боловч root-оос эхлэх заавар, ажилд бэлтгэх холбоос дутуу байв. Үүнийг root README/AGENTS, өөрийн дадлагын practice README, SYSTEM_MAP, ENVIRONMENT, CAREER_PATH материалаар нөхөв. Plan 1.1 нь 72 ID/дараалал/төгсөх босгоо хадгалсан. PROGRESS-д IT-ийн 4-р курс, ажилтай болох зорилго, 10 цаг/долоо хоног, зах зээл шийдээгүйг бүртгэсэн; D00 болон модулиуд `not_started` хэвээр.

Хичээл бэлтгэх/заах бүрд албан ёсны интернэт эх **ба жишээ** нээж, ашигласан хэсэг/огноо, өөрчилсөн жишээ, код ажиллуулсан эсэхийг ялгах дарааллыг AI_TUTOR_GUIDE, SOURCES, AUTHORING_GUIDE, root AGENTS-д тусгав. Энэ нь цаашдын хичээл хүргэлтийн дүрэм; бүх хуучин хичээлийг өнөөдөр дахин судалсан гэсэн тайлан биш.

**Бодит шалгалт:** Node24.13.1/npm11.8.0/Git2.52.0.windows.1-ийн хувилбар, VS Code/psql/Docker CLI-ийн байрлалыг шалгасан. `npm.cmd run verify` (M01) нь 5 resource/query/404/private-file/405/HEAD PASS. Байгаа `C:/Users/sotgo/playwright`-ийн Chromium-оор M01 `verify-browser.mjs` ажиллаж semantic heading/required form/GET query/static list/Tab focus/320–768–1280 өргөний шалгалт PASS; 320/1280 screenshot-ийг нүдээр харсан. M02-ийн одоо байгаа smoke нь 6 жишээ ба зориудын TypeError fixture-ийг PASS болгосон. Эдгээр нь суралцагчийн ажил биш.

Хараат бус агуулгын хяналтаар root navigation, нэг үйлдлийн системийн зураглал, цаг/зорилгын уялдаа, эхтэй хичээл бэлтгэх дүрэм, ажилд бэлтгэх саналд blocker илрээгүй. Structural хяналтаар үндсэн plan/index/file-ийн 72 ID, D00, 12 checkpoint, локал холбоос, UTF-8, code fence-ийг тулгасан.

Source-only ZIP-ийн бүтэц энэ шинэчлэлтээр **root wrapper** болсон: root README/AGENTS + practice README + full-stack1 үндсэн материал + full-stack нэмэлт лавлах. Ингэснээр хоёр багцын хоорондох root холбоосууд задласан орчинд зөв байна. Өмнөх flat ZIP-ийн snapshot/hash-ийг локал `.cache/goal-environment-review/` дотор хадгалж, архивт оруулаагүй. Шинэ ZIP-ийг CRC, source-той байт бүрээр нь тулгах, local link ба SHA-256 шалгалтаар баталж шинэчилсэн; шинэ hash нь `../fullstack-course.sha256`.

Эцсийн structural/package дүн: **510 source файл, 292 Markdown, 787 локал холбоос, үндсэн 72 ID + D00 + 12 checkpoint PASS**. Бүх архивын entry-ийн байт одоогийн source-той таарсан; dependency/cache/DB data/generated output/нууц key файл оруулаагүй. Архивыг тусдаа локал хавтаст задалж, тэндээс M01 HTTP verify ба M02-ийн 6 жишээ/зориудын алдааны smoke-ийг dependency суулгалтгүй ажиллуулсан: PASS. Source жишээ, хичээлийн файл ба checkpoint requirement нь өмнөх батлагдсан багцаас өөрчлөгдөөгүй. Байгаа `.cache/goal-environment-review/audit.json` нь энэ scoped шалгалтын дэлгэрэнгүй локал тайлан.

Хязгаар: аппын source/dependency/lockfile өөрчлөөгүй. Бүх DB/browser suite, public CI/HTTPS/deploy, Docker engine-ийг дахин ажиллуулсан гэж дүгнээгүй. Сургалтын 55437 DB зогссон, Docker engine байхгүй нь D00/M01 эхлэхэд саадгүй. Ажил/цалингийн баталгаа өгөөгүй; бодит зорилтот зарын судалгааг суралцах явцад бөглөх загвартай үлдээсэн.

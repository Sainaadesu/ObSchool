# M09 · PostgreSQL session ба эрхийн жижиг жишээ

Энэ нь заасан API slice, түүнийг ажиглах жижиг transport UI. Бүтэн P2 UI, production deployment, эсвэл бие даасан шалгалтын шийдэл биш. Жинхэнэ account/email/password бүү ашигла; бүх demo/test нь зохиомол. Live password recovery/email verification/MFA одоохондоо байхгүй.

## Орчин ба тусгаарлалт

Node v24.13.1/npm11.8.0, PostgreSQL18.6. M07-ийн **зориулалтын локал** cluster: `127.0.0.1:55437`, database `fullstack_course`, password-гүй dummy role `course_student`. Энэ trust fixture тохиргоо production-д зориулагдаагүй. M07 cluster ажиллаагүй бол [M07-ийн setup](../M07/setup-db.ps1) ба түүний зааврыг эхэлж ашиглана; M09 нь PostgreSQL суулгах/бүх cluster-ийг reset хийхгүй.

M09 зөвхөн `m09_demo.users`, `tasks`, `auth_sessions`, `sessions` хүснэгт хэрэглэнэ. Public-ийн `users/projects/tasks`, M07-ийн exclusive `fullstack_course_test`-д хүрэхгүй. DB connector зөвхөн canonical dummy URL хүлээн авч, query/hash/password/wrong target-ийг reject хийгээд pg-д host/port/user/database/options-ийг шинээр ил config болгон өгнө. Ambient PG env ба URL query override-аас хамгаалсан no-network regression бий.

Root-оос PowerShell-д:

```powershell
Set-Location -LiteralPath '.\course\examples\M09'
npm.cmd ci --cache .\.npm-cache
$env:DATABASE_URL = 'postgresql://course_student@127.0.0.1:55437/fullstack_course'
$env:APP_ORIGIN = 'http://127.0.0.1:5179'
npm.cmd run setup
npm.cmd start
```

`http://127.0.0.1:5179` нээ; Ctrl+C зогсооно. App зөвхөн loopback дээр сонсоно. Database schema idempotent үүснэ; public эсвэл бусад хэрэглэгчийн өгөгдлийг устгах команд байхгүй. Хуучин өөрийн M09 demo мөр хадгалагдаж үлдэнэ.

## Яг ямар хамгаалалттай вэ?

- Password нь стандарт Node `crypto.scrypt`-ээр N=131072/r=8/p=1, random16-byte salt,32-byte key; maxmem256MiB, нэг процесст2 зэрэг hash-ын хязгаартай. Энэ нь OWASP-ийн зөвшөөрсөн scrypt profile; Argon2id нь OWASP-ийн эхний сонголт хэвээр. Шинэ алгоритм зохиогоогүй. Password policy15–128 UTF-16 нэгж; password trim/lowercase хийхгүй. Account email lowercase болгох нь demo-ийн ил сонголт.
- `express-session`+`connect-pg-simple`: cookie-д opaque session ID, data PostgreSQL-д. Login SID/CSRF rotate; idle15мин, absolute8цагийг server шалгана. Logout нэг SID-г revoke хийж destroy/clear; tombstone нь хуучин in-flight save session-ийг дахин амилуулсан ч authorize хийхгүй. Password change/revoke-all нь `auth_version` өсгөж бүх хуучин session-ийг дараагийн request дээр татгалзана. Аль хэдийн эхэлсэн бизнес үйлдлийг цаг хугацаа ухрааж буцаахгүй.
- `csrf-sync` synchronizer token+unsafe request бүрийн exact Origin. POST/PUT/PATCH JSON body,8KB limit; DELETE bodyгүй байж болно, CSRF/Origin хэвээр. SameSite=Lax нь нэмэлт хамгаалалт, token/owner check-ийг орлохгүй.
- API query бүр authenticated owner ID-гаар хязгаарлагдана; client owner/role тогтоохгүй. Foreign resource404 болгох нь existence нуух policy.401=нэвтрэлтгүй/expired/revoked;403=Origin/CSRF татгалзсан.
- Global/IP/account throttle; rate store нь нэг process-ийн memory. Олон replica дээр shared limiter store шаардлагатай. Helmet CSP/headers, client-ийн `textContent`, parameterized SQL, strict schema, raw password/cookie/token-гүй event log.

Local HTTP-д `m09.sid`, HttpOnly, SameSite=Lax, Path=/, Secure=false. Production profile-д HTTPS origin+supplied secret зайлшгүй; `__Host-m09.sid`, Secure, HttpOnly, SameSite=Lax, Path=/, Domain байхгүй. Known loopback reverse proxy-г ил тохируулж болох ч default trust proxy=false. Бодит TLS/hosting-ийг энэ жишээ deploy хийгээгүй.

Local SESSION_SECRET байхгүй бол cryptographic random key **зөвхөн memory-д** үүснэ. Бүтэн process restart бүр key солигдоход хуучин cookie хүчингүй болно. Persistent store нь key-ийн тогтвортой байдлыг орлохгүй. Production key-г өөрийн secret manager/env-ээр өгнө; утгыг README/log/browser bundle-д бичихгүй. Session/ревокийн metadata cleanup/retention, account verification/blocklist/MFA, distributed rate limit, migration role separation нь нийтэд гаргахын өмнөх тусдаа ажил.

## API гэрээ

Success/error JSON нь `{success,data,error,pagination}` дөрвөн талбартай; хамаарахгүй утга null. DELETE204 bodyгүй. Task нь `{id,title,done}`, title trim хийсний дараа1–80 JS UTF-16 нэгж; SQL char_length нь Unicode code point тоолдог тул emoji-ийн тоо яг адил биш. Эдгээр нь хэрэглэгчийн харж буй grapheme тоологч биш.

| Хүсэлт | Зорилго/үр дүн |
|---|---|
| GET `/api/csrf` | Session bootstrap; `data.csrfToken`; response no-store. Token-ийг URL/log-д бичихгүй. |
| POST `/api/auth/register` | `{email,password}`; шинэ/байгаа email-д ижил202 public message; шууд login хийхгүй. |
| POST `/api/auth/login` | Зөв үед200 `{user,csrfToken}`, cookie rotate; буруу/байхгүй account-д ижил401 message. |
| GET `/api/auth/me` | Одоогийн account id/email, нууц/hash үгүй. |
| POST `/api/auth/logout` | Cookie session-г revoke/destroy/clear. |
| POST `/api/auth/password` | `{currentPassword,newPassword}`; current password дахин шалгаж, hash/version update, session хүчингүй; дахин login. |
| POST `/api/auth/revoke-sessions` | `{password}` дахин шалгаж бүх хуучин session хүчингүй. |
| GET/POST `/api/tasks` | Өөрийн жагсаалт/шинэ title. Demo list хамгийн их100 мөр; full pagination implementation биш. |
| GET/PATCH/DELETE `/api/tasks/:id` | Зөвхөн өөрийн task; PATCH title/done-ийн нэгээс багагүй талбар. |

Unsafe хүсэлтэд browser cookie-оо өөрөө явуулна; JS нь `X-CSRF-Token` тавина. Node-ийн test client browser cookie jar-ийг жижиг helper-ээр загварчилсан; `fetch` Node-д cookie автоматаар хадгалдаг гэж заахгүй.

UI `/` нь register/login/create/list/logout л үзүүлнэ. Refresh-ийн local UI flag нь sign-in дэлгэц рүү буцдаг; server session үргэлжилсэн эсэхийг `/api/auth/me`-ээр нотолно. Бүтэн сэргээх/edit/search UX биш.

## Шалгалт ба бодит үр дүн · 2026-10-30

```powershell
npm.cmd test
npm.cmd audit --cache .\.npm-cache
```

Бодитоор19/19 PASS: scrypt valid/wrong/profile; URL/ambient-PG guard; IP/account429; real PostgreSQL+HTTP A→B GET/PATCH/DELETE404; Origin/CSRF/owner injection; old-CSRF-token/tampered-cookie; malformed/oversize/80–81 input; script/SQL текст literal; logout ба re-login tombstone resurrection; generic credentials; same-key app restart; password change/revoke; idle/absolute expiry; disabled account. Production cookie flags нь **loopback TLS-proxy simulation**, жинхэнэ HTTPS test биш. Audit тухайн өдрийн lockfile-д0 vulnerability гэж гарсан; бүх эрсдэлгүй гэсэн баталгаа биш.

Independent review-ээр re-login rotation-ийн өмнөх authenticated SID-ийн stale store save тэр session-ийг амилуулах нөхцөл олдсон. Regression эхлээд200≠401 гэж RED болсон; хуучин SID-г regenerate-ийн өмнө revoke хийсний дараа GREEN. URL/ambient-PG guard ч parser-ийн эцсийн config-ийг networkгүй шалгах negative regression-тэй. Эдгээр засвар бүх үл мэдэгдэх эрсдэл арилсны баталгаа биш.

### Server source coverage

Node v24.13.1-ийн built-in coverage-оор дээрх19 тестийг нэг удаа ажиллуулж lines/branches/functions тус бүр80%-ийн босго тавихад PASS болсон:

```powershell
node --test --test-concurrency=1 --experimental-test-coverage --test-coverage-include='src/*.mjs' --test-coverage-exclude='src/server.mjs' --test-coverage-lines=80 --test-coverage-branches=80 --test-coverage-functions=80 test/*.test.mjs
```

Хэмжилтийн хүрээ нь өөрийн auth backend-ийн **таван файл**: app/passwords/security/repository/db. Зөвхөн server entry-ийн асаах/зогсоох glue (`src/server.mjs`) source-оос хасагдсан. Dependency, тест, browser transport UI, SQL/config файл нь энэ server-source хэмжилтийн хүрээнд ороогүй. DB helper-ийн setup CLI салбар хэмжилтэд үлдсэн; дутуу coverage-тай өөрийн handler-ийг сонгон хасаагүй.

| Файл | Lines | Branches | Functions |
|---|---:|---:|---:|
| app.mjs |100.00%|85.29%|88.00%|
| db.mjs |85.71%|82.35%|100.00%|
| passwords.mjs |80.00%|83.33%|100.00%|
| repository.mjs |100.00%|100.00%|100.00%|
| security.mjs |100.00%|89.29%|100.00%|
| **Нийт** |**96.43%**|**87.32%**|**94.55%**|

Энэ Node report нь гурван metric гаргасан; **statements coverage хэмжсэн гэж мэдэгдээгүй**. Тайлан `output/coverage-baseline.txt`-д. Хэмжилт80% давсан тул тоо өсгөх зорилгоор нэмэлт implementation эсвэл давхардсан тест оруулаагүй. Зардалтай hash-ын busy/oversize guard, setup CLI, зарим failure hook зэрэг дутуу зам үлдэнэ; өндөр coverage нь бүх security зан төлөв эсвэл бүтэн P2 UI батлагдсан гэсэн үг биш. M10/P3-ийн дөрвөн metric-ийн тусдаа шаардлагыг энэ гурван metric орлохгүй.

Сонголтот зохиогчийн browser smoke:

```powershell
node verify-browser.mjs 'C:/Users/sotgo/playwright/node_modules/playwright/index.mjs'
```

Playwright1.58.2 Chromium дээр signup/login/create/literal-XSS text/logout, HttpOnly cookie JS-д уншигдахгүй, localStorage token байхгүй, хоёр browser context-ийн owner negative,320px no-overflow PASS; page error0. Screenshot-ийг нүдээр үзсэн. Энэ module-ийн зам нь зохиогчийн орчин; үндсэн demo-д Playwright шаардахгүй.

Tests нь random fake account/password-ийг runtime-д үүсгэж, зөвхөн өөрийн үүсгэсэн email/unique session table-ийг cleanup хийнэ. Test DB нь M07 exclusive DB биш, зөвхөн өөрийн schema. Суралцагчийн independent mastery-г эдгээр author tests батлахгүй.

Хязгаар: live recovery/email verification/MFA/breach-password blocklist, public TLS/production proxy, олон replica/concurrent distributed load, бүтэн security audit хийгээгүй. Та дээрх хамгаалалтыг ойлгож өөрийн P2 дээр хэрэгжүүлэн negative test-ээр батлах ёстой.

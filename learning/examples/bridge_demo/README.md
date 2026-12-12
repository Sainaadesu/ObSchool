# Багшийн нэгтгэсэн жишээ — миний өнгө

**Хэзээ үзэх:** C08-03/C09-02-ын дараа, C10-ын API/DB/browser шалгалттай холбоно. Энэ нь багшийн жишээ; өөрийн W3 бүртгэлийн CRUD, W5/W6-ийн бэлэн шийдэл биш. Хэрэглэгч бүр нэг өнгө сонгоно. Хадгалсан өнгө PostgreSQL-д байна; browser дахин нээхэд түлхүүрээ дахин өгч уншина.

```text
Туяагийн түр түлхүүр → сервер hash-аар session танина → owner=demo-a
Өнгө=green → owner-ийг серверээс авна → SQL UPDATE → COMMIT → хадгалсан өнгө
Батын түлхүүр + Туяагийн URL → сервер404 → Туяагийн өнгө browser-д ирэхгүй
```

`frontend/src/api.ts` HTTP JSON-ийг шалгана; `backend/routes.py` request бүрд таних/эрх шалгана; `storage.py` параметртэй SQL ба transaction хэрэглэнэ. Client-ийн owner field-д итгэхгүй. SQL хүснэгт ба CHECK нь хадгалалтад давхар хамгаалалт болно.

## 1. Тусдаа орчин

Төслийн root `C:\Users\sotgo\full-stack`-оос ажиллана. [C05 setup](../C05/README.md)-ийн шинэ student cluster55441, `course_admin`, limited `lesson_student` хэрэгтэй. Үндсэн5432 service рүү шилжүүлэхгүй. Энэ бэлтгэлийн автомат QA нь тусдаа55443 cluster байсан; learner practice ашиглаагүй.

```powershell
& C:\Python314\python.exe -m venv practice/teacher-bridge/.venv
& practice/teacher-bridge/.venv/Scripts/python.exe -m pip install -r learning/examples/bridge_demo/requirements.lock
& practice/teacher-bridge/.venv/Scripts/python.exe -m pip check
```

Lock нь цэвэр virtual environment-д шалгасан C08-ийн хувилбаруудтай адил. Бүх course dependency-г эхлэхэд суулгахгүй; энэ жишээг үзэх үед л бэлтгэнэ.

Шинэ database-ийг cluster admin-аар үүсгэ. Хэрэв нэр аль хэдийн байвал зогсоо; устгаж/reset хийхгүй. Student password-ийг admin command-д санамсаргүй өвлүүлэхгүй:

```powershell
$bridgePgBin = 'C:\Program Files\PostgreSQL\18\bin'
$bridgeSavedPassword = $env:PGPASSWORD
Remove-Item Env:PGPASSWORD -ErrorAction SilentlyContinue
try {
    & "$bridgePgBin\createdb.exe" -h 127.0.0.1 -p 55441 -U course_admin -O lesson_student course_bridge_demo
    if ($LASTEXITCODE -ne 0) { throw 'Create a new isolated database; do not reset an existing target' }
} finally {
    if ($null -eq $bridgeSavedPassword) { Remove-Item Env:PGPASSWORD -ErrorAction SilentlyContinue }
    else { $env:PGPASSWORD = $bridgeSavedPassword }
    Remove-Variable bridgeSavedPassword
}
$bridgeStudentSecure = Read-Host 'lesson_student password' -AsSecureString
$env:PGPASSWORD = [System.Net.NetworkCredential]::new('', $bridgeStudentSecure).Password
$bridgeStudentSecure.Dispose()
$env:BRIDGE_DB_URL = 'host=127.0.0.1 port=55441 dbname=course_bridge_demo user=lesson_student'
& "$bridgePgBin\psql.exe" -X -w -v ON_ERROR_STOP=1 -h 127.0.0.1 -p 55441 -U lesson_student -d course_bridge_demo -f learning/examples/bridge_demo/backend/schema.sql
if ($LASTEXITCODE -ne 0) { throw 'Schema failed; do not continue or reset data' }
```

Python-ийн DSN guard зөвхөн loopback55441/55443, `course_bridge_demo`, `lesson_student`-ийг хүлээнэ. `hostaddr`-ийг127.0.0.1 болгож тогтоон, service/options зэрэг нуугдмал routing override-ийг хориглоно. Password-ийг DSN-д хийхгүй; PGPASSWORD эсвэл C05-ийн тусдаа PGPASSFILE хэрэглэнэ.

## 2. Хоёр зохиомол session

Энэ нь password бүртгэл/login бүтээгдэхүүн биш. Operator нэг цагийн хугацаатай хоёр random opaque Bearer түлхүүр үүсгэнэ; DB-д зөвхөн SHA-256 hash хадгална. Түлхүүрийг эзэмшиж байгаа хүнийг тухайн synthetic owner гэж таних жижиг жишээ.

```powershell
function New-BridgeDemoToken {
    $bridgeBytes = [byte[]]::new(32)
    $bridgeRng = [System.Security.Cryptography.RandomNumberGenerator]::Create()
    try { $bridgeRng.GetBytes($bridgeBytes) } finally { $bridgeRng.Dispose() }
    return [Convert]::ToBase64String($bridgeBytes).TrimEnd('=').Replace('+','-').Replace('/','_')
}
$env:BRIDGE_TOKEN_A = New-BridgeDemoToken
$env:BRIDGE_TOKEN_B = New-BridgeDemoToken
& practice/teacher-bridge/.venv/Scripts/python.exe -X utf8 learning/examples/bridge_demo/backend/seed.py
if ($LASTEXITCODE -ne 0) { throw 'Seed failed; do not overwrite existing users' }
```

`demo-a` нь Туяа, анхны өнгө amber; `demo-b` нь Бат, blue. **Энэ эхний terminal-ийг operator-ийн terminal хэвээр, command prompt-той байлга.** Тэнд token env ба New-BridgeDemoToken функц бий; серверийг дараагийн terminal-д асаана. Түлхүүрийг terminal/log/chat/repo-д хэвлэхгүй.

Хугацаа дууссан, logout хийсэн, backend тест эсвэл E2E-г дахин ажиллуулах үед эхний terminal-д шинэ session бэлтгэнэ:

```powershell
$env:BRIDGE_TOKEN_A = New-BridgeDemoToken
$env:BRIDGE_TOKEN_B = New-BridgeDemoToken
& practice/teacher-bridge/.venv/Scripts/python.exe -X utf8 learning/examples/bridge_demo/backend/seed.py --renew
if ($LASTEXITCODE -ne 0) { throw 'Renewal failed; do not assume new keys work' }
```

Хуучин demo session-ууд revoke болно, хэрэглэгч/хадгалсан өнгө өөрчлөгдөхгүй. Ижил хуучин түлхүүрийг дахин ашиглахгүй. Ажиллаж буй API шинэ session-ийг DB-ээс унших тул дахин асаах шаардлагагүй.

## 3. Дэлгэц ба сервер

Хоёр дахь terminal-д root-оос frontend хавтас руу орно:

```powershell
Set-Location learning/examples/bridge_demo/frontend
npm ci
npm run test:coverage
npm run build
```

Frontend build хийсэн **хоёр дахь terminal**-д root руу буцаад API-ийн DB env-ийг ил тохируул. Шинэ terminal эхний terminal-ийн env-ийг өвлөнө гэж тооцохгүй; API-д A/B token env хэрэггүй:

```powershell
Set-Location C:\Users\sotgo\full-stack
$bridgeApiSecure = Read-Host 'lesson_student password' -AsSecureString
$env:PGPASSWORD = [System.Net.NetworkCredential]::new('', $bridgeApiSecure).Password
$bridgeApiSecure.Dispose()
$env:BRIDGE_DB_URL = 'host=127.0.0.1 port=55441 dbname=course_bridge_demo user=lesson_student'
& practice/teacher-bridge/.venv/Scripts/python.exe -m uvicorn server:create_app --factory --app-dir learning/examples/bridge_demo/backend --host 127.0.0.1 --port 8290 --no-access-log
```

`http://127.0.0.1:8290/` нээнэ. Build хийсэн UI ба API нэг origin; development proxy хэрэгтэй үед [frontend README](frontend/README.md)-г дага. Өөр port/process эзэлсэн бол танихгүй process зогсоохгүй.

Түр demo түлхүүрийг UI-д өгөхдөө prompt чөлөөтэй байгаа **эхний operator terminal**-д `Set-Clipboard -Value $env:BRIDGE_TOKEN_A`, password талбарт paste хийгээд `Set-Clipboard -Value ''` хийнэ. Clipboard нь түр plaintext хуулбар тул зөвхөн энэ synthetic demo-д хэрэглэ; chat/screenshot-д бүү оруул. Өөрөө сонгосон өнгөө хадгалаад reload хий: browser түлхүүрээ мартана, дахин оруулахад SQL-д хадгалсан өнгө ирнэ. B түлхүүрээр тусдаа browser context ашиглан өөрийн өнгийг харьцуул.

Салах үед сервер revoke-оо DB-д батална. UI сүлжээний алдаанд сервер дээр revoke батлагдсан гэж амлахгүй. Browser localStorage/sessionStorage/cookie-д түлхүүр хадгалахгүй; server resource бүрийн owner-ийг шалгана. Cookie-only хүсэлт auth болохгүй. CORS/client button нуух нь authorization биш.

## 4. Ажиллаж буй урсгалыг мөрдөх

| UI үйлдэл | HTTP | Сервер/SQL-ийн утга |
|---|---|---|
| Холбогдох | GET `/api/me` | Bearer digest → expiry/revoked шалгах → id,label |
| Өөрийн өнгө | GET `/api/preferences/{id}` | current owner мөн үү → өөрийн мөр |
| Хадгалах | PUT `/api/preferences/me`, `{color}` | strict schema → authenticated owner-оор UPDATE/COMMIT |
| Салах | DELETE `/api/session` | token hash-ийн revoked_at →204 |

Success JSON нь `{success:true,data:...,error:null}`; safe error нь `success:false`, `data:null`, `error.code/message`. Буруу/хугацаа дууссан түлхүүр401; бусдын/байхгүй owner404; буруу өнгө/илүү owner field422. `/api/health` нь process alive, бүх DB ажиллагааны health баталгаа биш.

Бодит API-д ганц process-ийн bounded120 request/60sec cap, no-store, CSP/self, nosniff header бий. Public TLS/deployment, distributed rate limit, password account lifecycle, олон worker-ийн ажиллагааг энэ жижиг жишээ батлахгүй. Logout-оос өмнө аль хэдийн authorized болсон in-flight request-ийг буцааж цуцалдаг систем гэж үзэхгүй.

## 5. Шалгалт ба нотолгоо

Prompt чөлөөтэй эхний operator terminal-д root-оос:

```powershell
$env:BRIDGE_TEST_DB_URL = $env:BRIDGE_DB_URL
& practice/teacher-bridge/.venv/Scripts/python.exe -m pytest learning/examples/bridge_demo/backend -q
```

2026-11-07: цэвэр Python3.14.3/lock орчинд **22 тест pass**, үүнээс4 нь жинхэнэ PostgreSQL. SQL owner/persistence/expiry/revoke, transaction rollback, seed overwrite refusal, renewal хадгалалтыг шалгасан. DB URL байхгүй бол тэр4 skip; mock/HTTP тестийн pass нь DB шалгасан гэсэн үг биш. Тестүүд өөрсдийн үүсгэсэн test-* мөрүүдийг л цэвэрлэнэ; seed/renew тест нь энэ хоёр synthetic demo session-д хүрнэ, learner data-д хүрэхгүй.

**Backend тестийн дараа operator-ийн өмнөх A/B түлхүүр хүчингүй болсон байна.** UI/E2E-д дахин орохын өмнө §2-ын шинэ env A/B үүсгэх + `seed.py --renew` блокийг эхний terminal-д ажиллуул. Schema үүсгэх/анхны seed-ийг дахин ажиллуулахгүй; хоёр дахь terminal-ийн API-г асаалттай үлдээж болно.

Backend-ийн бүх6 executable source: statement187/200=93.5%, branch34/42=80.95%, нийлмэл91.32%; [тайлан](backend/coverage-results.json). Зарим startup/pool failure/CLI зам үлдсэн. Frontend-ийн бүх5 source: **26 тест**, line/statement/function/branch100%; жишээний хэмжилт нь W3-ийн coverage биш.

Бодит8290 API + шинэ SCRAM PostgreSQL + Chromium дээр **2 E2E pass**: хоёр owner, save/reload/re-enter, бусдын мөр404, forged owner422, logout/replay401, B session хэвээр. Нөгөө тест нь intercepted network failure; DB өөрөө тасарсан туршилт биш. Default trace/video/screenshot унтраалттай. E2E нь A-г revoke хийдэг тул дахин ажиллуулахын өмнө шинэ session бэлтгэ; raw credential-тэй output нийтлэхгүй.

Browser binary байхгүй шинэ машинд frontend хавтсаас `npx playwright install chromium` хийж болно; бусад бүх browser-ийг суулгах шаардлагагүй. Энэ QA суулгасан Chromium binary-г дахин ашигласан болохоос цоо шинэ OS/browser install туршилт биш. [Playwright-ийн browser installation](https://playwright.dev/docs/browsers)-ийн хувилбарт таарсан зааврыг дага.

[Нууцгүй орчны тайлан](../../environment_checks.json), [нийт бэлтгэлийн бүртгэл](../../BUILD_STATUS.md)-д яг хийсэн хүрээг хар. Суралцагчийн эзэмшил нэмээгүй.

## 6. Дуусгах ба өөрөө оролдох

Серверийн өөрийн terminal-д Ctrl+C. Password/token env-тэй terminal бүрд дараахыг хий:

```powershell
Remove-Item Env:BRIDGE_TOKEN_A,Env:BRIDGE_TOKEN_B,Env:BRIDGE_DB_URL,Env:BRIDGE_TEST_DB_URL,Env:PGPASSWORD -ErrorAction SilentlyContinue
Set-Clipboard -Value ''
```

Cluster-ийг C05-ийн өөрийн datadir stop командаар зогсооно; data/backup-ийг автоматаар устгахгүй. W3 дээр өөрийн домэйн, schema, auth lifecycle, CRUD ба зайлшгүй кейсээ өөрөө төлөвлөж хий. Энэ жишээний нэг хүсэлтийг тайлбарлаж, client owner-г яагаад шийдэхгүйг хэлсний дараа өөр төсөлдөө хэрэглэ.

## Эх, хувилбар, хил

2026-11-06/07: [FastAPI HTTPBearer](https://fastapi.tiangolo.com/reference/security/), [lifespan](https://fastapi.tiangolo.com/advanced/events/), [Psycopg transaction contexts](https://www.psycopg.org/psycopg3/docs/basic/transactions.html#transaction-contexts), [PostgreSQL18 connection keywords](https://www.postgresql.org/docs/18/libpq-connect.html#LIBPQ-PARAMKEYWORDS), [initdb pwfile/auth](https://www.postgresql.org/docs/18/app-initdb.html)-ийг нээсэн. Ерөнхий dependency/transaction жишээг synthetic color preference, хязгаарлагдсан role, hash-тай DB session, strict envelope болгож өөрчилсөн. HTTPBearer өөрөө session store биш; expiry/revocation/owner policy-г энд тусад нь хэрэгжүүлсэн.

2026-11-07: [Python secrets — token_urlsafe](https://docs.python.org/3.14/library/secrets.html#secrets.token_urlsafe), [OWASP Session Management — ID content/value](https://cheatsheetseries.owasp.org/cheatsheets/Session_Management_Cheat_Sheet.html#session-id-content-or-value), [PowerShell Read-Host — secure input](https://learn.microsoft.com/en-us/powershell/module/microsoft.powershell.utility/read-host)-ийг нээж random opaque түлхүүр, серверийн session утга, secure prompt-ийн зорилгыг тулгасан. PowerShell-ийн RandomNumberGenerator32 byte→URL-safe token ба Python-ийн test token үүсгэх аргыг ялгасан; хүний password typing/clipboard хэрэглээг автомат E2E хийсэн гэж нэрлээгүй.

Бодит DB/HTTP/browser шалгалтыг дээр ялгасан; human learning trial, public deployment, бодит хэрэглэгч/мэдээлэл, cloud/API төлбөр ашиглаагүй.

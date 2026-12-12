# Нэг хэрэглэгчийн өнгө — React дэлгэц

Энэ нь багшийн тусдаа жижиг жишээ. Суралцагчийн W3 CRUD бүтээлийн шийдэл биш. Бүх системийн setup/DB/token алхмыг [дээд README](../README.md)-ээс дагана. Энэ frontend нэг хэрэглэгчийн өөрийн өнгийг л уншиж хадгална.

## Шинэ орчин

Root-оос `Set-Location learning/examples/bridge_demo/frontend` хийгээд **энэ хавтсанд**:

```powershell
npm ci
npm run test:qa
npm run test:coverage
npm run build
```

`package-lock.json` хадгалагдсан. Энэ frontend-ийн `node_modules` жинхэнэ өөрийн суулгалт; хуучин C09/M10 junction биш. Python/DB dependency-г npm суулгахгүй.

Build-ийн `dist/`-ийг backend same-origin-оор `http://127.0.0.1:8290/` дээр өгнө. Хөгжүүлэх үед API8290-оо тусдаа ажиллуулаад:

```powershell
npm run dev
```

Vite8291 зөвхөн loopback дээр; `/api`-г8290 руу proxy хийнэ. Port эзэлсэн бол strictPort нь зогсоно; танихгүй process kill хийхгүй. Proxy нь development тохиргоо, backend-ийн эрхийн шалгалтыг орлохгүй.

## Урсгалыг унших

1. Password талбарт сургалтын хэрэглэгчийн түр түлхүүрээ өгнө. `connect()` нь `/api/me` дараа нь тухайн owner-ийн preference-г уншина.
2. Envelope ба data-г `api.ts` runtime дээр шалгана; TypeScript type annotation дангаараа HTTP JSON-ийг батлахгүй.
3. Өнгө сонгоод хадгалахад зөвхөн `{color}` дамжина. Owner-ийг client body-д шийдэхгүй; backend authenticated user-ээс авна.
4. Reload хийхэд browser дахь түлхүүр арилна. Түлхүүрээ дахин оруулбал PostgreSQL-д хадгалсан өнгө ирнэ.
5. Салах үед сервер session-ийг revoke хийнэ. Хариу тасарвал browser түлхүүрээ мартсан ч сервер дээр revoke батлагдсан гэж UI амлахгүй.

Түлхүүр URL, localStorage/sessionStorage, cookie, log-д бичигдэхгүй; зөвхөн memory болон Bearer header-т байна. Энэ жишээ password бүртгэл/login систем биш. Public hosting, TLS, production session issuance энэ frontend-ийн хийсэн ажил биш.

## Шалгалт

2026-11-06-ны бэлтгэлд шинэ өөрийн npm install125 package; TypeScript6.0.3/Vite8.3.5 build pass. TDD-д minimal stub дээр15 тест унасан; хэрэгжүүлсний дараа26 component/API/entry тест pass. JSON color array-г string болгон далд хөрвүүлж болдгийг нэмэлт унасан тестээр зассан.

2026-11-07-ны үргэлжлэлд junction биш өөрийн `node_modules` дээр `npm ci`125 package/9 секунд, component/API/entry26 тест, typecheck/build дахин pass. Кодын унших хэлбэрийг TypeScript syntax tree printer-ээр цэгцэлсний дараах шинэ хэмжилт:

Бүх өөрийн `src/**/*.{ts,tsx}` доторх5 executable файл хамрагдсан: statement73/73, branch60/60, function27/27, line68/68=100%. Main entry, API reader, reducer/action-ийг хасаагүй. [Coverage snapshot](coverage/coverage-summary.json) нь энэ жижиг жишээний хэмжилт; суралцагчийн эзэмшлийн баталгаа биш.

Бодит browser + PostgreSQL шалгалт:

```powershell
npm run test:e2e
```

QA target-ийн хамгаалалтыг `node --test qa-target-check.mjs` командаар тусад нь шалгана:2 Node test pass. `BRIDGE_BASE_URL` нь зөвхөн http://127.0.0.1:8290 эсвэл8291 origin байж болно; remote/credential-bearing/path/query URL-ийг түлхүүр оруулахаас өмнө reject хийнэ.

Үүний өмнө шинэ тусгаарласан DB/session, ажиллаж буй8290 server, `BRIDGE_TOKEN_A/B`-тай QA process хэрэгтэй. Жинхэнэ production key ашиглахгүй; test нь A session-ийг зориуд хүчингүй болгодог тул дахин ажиллуулахад шинэ session бэлтгэнэ. Шинэ компьютерт Chromium binary байхгүй бол frontend хавтсаас `npx playwright install chromium` ажиллуулна. QA-д өмнө суусан Chromium-ийг ашигласан; шинэ OS дээр browser суулгах алхмыг туршсан гэж үзэхгүй.

`npm run test:e2e` нь байнгын Node `qa-runner.mjs`-ээр ажиллана; Python шаардахгүй. Хоёр түлхүүр нь ялгаатай, зөвхөн URL-safe32–128 тэмдэгттэй байна. Runner child-ийн stdout/stderr-ийг нийлбэр2MB дотор барьж, бүтэн token-уудыг сольсны дараа л хэвлэнэ; 88 секундийн deadline +2секунд хүртэл өөрийн process-tree cleanup буюу90секундын төсөвтэй. Хэмжээ/хугацааны хязгаарт хүрвэл тасархай raw output-ийг бүхэлд нь хаяна. Worker нь DB password/PGPASSFILE/DB URL/NODE_OPTIONS-ийг өвлөхгүй. `test-results`-ийн md/txt/json/log текстийг мөн redact хийнэ; symlink/junction-ийг дагахгүй, binary/хэт том generated artifact-ийг устгаж шалгалтыг амжилттайд тооцохгүй. Trace/screenshot/video болон command-line override унтраалттай. `test:qa` нь redaction, split chunk, timeout/output limit, credential/env, artifact/junction хамгаалалтын6 болон loopback target-ийн2 Node тестийг ажиллуулна.

Эхний E2E нь бодит API/DB: хоёр owner, save/reload, бусдын мөр404, forged owner422, logout/replay401. Хоёр дахь нь browser interception-оор network failure үүсгэнэ; бодит DB тасарсан гэж нэрлэхгүй. Runtime-ийн яг эцсийн дүнг [нийт бэлтгэлийн бүртгэл](../../../BUILD_STATUS.md)-ээс хар.

2026-11-07: root-ийн шинэ SCRAM PostgreSQL cluster/limited role, бодит8290 service ба build хийсэн UI дээр **2 Chromium E2E pass, 4.3 секунд, exit0**. Хоёр тусдаа browser context хэрэглэсэн; reload-ийн дараа түлхүүрээ дахин оруулахад DB-ийн өнгө хадгалагдсан, B-ийн өнгө өөрчлөгдөөгүй, A-ийн logout B-г хүчингүй болгоогүй. Test-ийн A түлхүүрийг хүчингүй болгосон; DB/cluster-ийг frontend runner зогсоогоогүй, lifecycle-ийг root QA удирдсан.

QA target guard нэмсний дараа шинэ session-тай ижил бодит урсгалыг дахин ажиллуулахад2 E2E3.3секунд, exit0. Backend pytest нь synthetic A/B session-ийг renew хийдэг тул дараагийн browser/E2E-ийн өмнө [operator-ийн renewal алхам](../README.md)-аар env A/B-г шинэчилнэ.

## Эх ба өөрчлөлт

2026-11-06: [React useState — Updating objects and arrays](https://react.dev/reference/react/useState#updating-objects-and-arrays-in-state), [Vite server.proxy](https://vite.dev/config/server-options#server-proxy), [MDN Using Fetch — Including credentials / Checking response status](https://developer.mozilla.org/en-US/docs/Web/API/Fetch_API/Using_Fetch) нээсэн. Эхийн ерөнхий state/request жишээг memory-only credential, нэг өнгө, envelope validation, owner/revocation болгон өөрчилсөн. React state-г шинэ объект буцаах reducer-ээр шинэчилнэ; server-ийн permission-ийг client UI-гаар орлуулахгүй.

2026-11-07: [React useReducer — Writing the reducer function](https://react.dev/reference/react/useReducer#writing-the-reducer-function), [Playwright fixtures — Built-in fixtures](https://playwright.dev/docs/test-fixtures#built-in-fixtures) нээж state-ийн шинэ object/dispatch ба хоёр тусдаа context-ийн шалгалтыг тулгасан. Playwright-ийн ерөнхий хуудасны жишээг энд owner тусгаарлалт, DB хадгалалт, revoke/replay болон тусдаа intercepted failure болгосон. Public hosting/live CI/production key ашиглаагүй.

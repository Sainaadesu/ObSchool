# C09-04 · React + native History/URL

[Бүтэн хичээл](../../../lessons/C09/C09-04.md). Existing C09 React/Vite/Playwright dependency ашиглана; шинэ router library нэмээгүй. **UI fixture:** Alice/Bob selector нь authentication биш; хоёр synthetic record хоёулаа client bundle-д байна. Server permission, account/password, API/PostgreSQL persistence-ийн баталгаа биш.

Parent [C09README](../README.md)-ийн dependency setup бэлэн үед root-оос:

```powershell
node learning/examples/C09/node_modules/vite/bin/vite.js learning/examples/C09/quality-bridge --host 127.0.0.1 --port 8321 --strictPort
```

`http://127.0.0.1:8321/?item=1` нээ. URLquery нь item/q; invalid/duplicate/unknown query-г UI reject хийнэ. List/detail,Back/Forward,refresh/filter, actor change үед old data clear, epoch/request/address guards. Reload нь fixture actor-ийг Alice болгон эхлүүлнэ; бодит app session-ийг server-ээс дахин батална. Зориудын180/20ms нь fixture delay, real latency биш. `vite.config.mjs` нь cache-г энэ шинэ quality-bridge хавтаст тусгаарлана.

Unit regression:

```powershell
node --experimental-test-coverage --test learning/examples/C09/quality-bridge/routes.test.mjs
```

2026-11-12 Node24.13.1: stub дээр3fail→implementation3pass. URL parse/build/encoding,ambiguous/invalid/overlong query,identity change clear,late previous-user response,same-user old-route response. `routes.mjs`-ийн native Node line/function/branch100%. Энэ unit тайланг бүх frontend гэж нэрлээгүй; доорх browser тайлан app.tsx-ийг мөн тусад нь хэмжсэн.

Browser flow нь **хоёр өөрийн loopback server** шаарддаг: энэ C09Vite8321 ба [C07CSS8322](../../C07/quality-bridge/README.md). Root-оос:

```powershell
node learning/examples/C09/quality-bridge/browser-check.cjs
```

Chromium145.0.7632.6/Playwright1.58.2 дээр CSS cascade/320px/focus/keyboard/wide layout + C09directURL/refresh/list-detail/Back-Forward/URLfilter/Alice-Bob/guest401/other404/invalidURL pass, uncaught page error0. Browser script нь өөрийн browser-ийг finally-д хаадаг; server-үүдийг тус тусын terminal-д Ctrl+C. Танихгүй process kill хийхгүй.

`browser-check.cjs` нь Chromium-ийн actual V8 function/range coverage-г navigation бүрээс хадгална. Raw ranges нь source-ийн хувь биш тул `coverage-report.mjs` existing Vitest-ийн `ast-v8-to-istanbul`, Vite AST parser, Istanbul coverage map-аар inline source-map-д тулгаж **анхны TSX/JS source руу** хөрвүүлэн navigation run-уудыг merge хийдэг. Source-map-ийн sourceContent яг current файлтай тохирох guard-тай; stale report-ийг PASS болгохгүй. Source exclusion/ignore нэмээгүй; хоёр maintained runtime файл app.tsx/routes.mjs, үүнд root mount, бүгд орсон. Test/QA scripts/config/type declaration, vendor,build,CSS нь тэр executable UI scope биш.

```powershell
node learning/examples/C09/quality-bridge/coverage-report.mjs
node learning/examples/C09/node_modules/typescript/bin/tsc -p learning/examples/C09/quality-bridge/tsconfig.json
```

| Эх файл | Lines | Statements | Functions | Branches |
| --- | ---: | ---: | ---: | ---: |
| app.tsx | 64/68=94.11% | 80/90=88.88% | 19/21=90.47% | 47/56=83.92% |
| routes.mjs, browser | 17/18=94.44% | 25/28=89.28% | 6/6=100% | 18/21=85.71% |

Файл тус бүрийн4үзүүлэлт≥80%; [source-coverage.json](output/playwright/source-coverage.json), [full Istanbul map](output/playwright/istanbul-coverage.json). Native Node ба browser тайлан нь өөр runner/тестийн багц тул routes-ийн хувийг нийлүүлж өсгөөгүй. Catch/unavailable,modifier click,unmount cleanup болон зарим boundary зам browser coverage-д үлдсэн; unit/behavior evidence-ийг хувийн тоо орлохгүй. Strict TypeScript check болон final Vite build pass. Эхний standalone typecheck-ийн CSS declaration дутуу алдааг scoped env.d.ts/tsconfig-оор зассан.

TypeScript/Vite build-ийн бодит дүнг [implementation report](../../../course-quality-review/implementation/core-p2.md)-ээс тулга. W3-ийн server/DB/authorization, true network cancellation, all-browser/a11y audit, real user learning trial энэ fixture-ийн баталсан хүрээнд орохгүй.

Эх:2026-11-12 [MDNHistoryguide](https://developer.mozilla.org/en-US/docs/Web/API/History_API/Working_with_the_History_API), [pushState](https://developer.mozilla.org/en-US/docs/Web/API/History/pushState), [ReactuseEffect](https://react.dev/reference/react/useEffect). Creature/person жишээг хуулалгүй query route + synthetic actor + immutable response guards болгон өөрчилсөн.

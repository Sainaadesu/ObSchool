# M03 ажиллуулдаг жижиг жишээнүүд

Энэ хавтас нь M03-ийн заасан жижиг жишээ. **P1-ийн бэлэн шийдэл биш.** Өөрийн ажлыг сургалтын үндсэн хавтасны `practice/P1`-д хийнэ. Core Task: `{id:number,title:string,done:boolean}`; ID эерэг safe integer.

Үндсэн хавтаснаас, нэмэлт package суулгахгүйгээр:

```powershell
node .\course\examples\M03\server.cjs
```

Дараах URL-уудыг browser-д нээнэ:

| Нэгж | URL-ийн path | Гол санаа |
|---|---|---|
| M03-01 | `/01-dom/` | Array → safe text DOM; дахин render. |
| M03-02 | `/02-events/` | Form validation, delegation, keyboard/focus. |
| M03-03 | `/03-storage/` | Snapshot, JSON/schema, corrupt raw-г хадгалах. |
| M03-04 | `/04-async/` | Promise, success/reject/finally, microtask/task trace. |
| M03-05 | `/05-fetch/` | HTTP/JSON/shape/network алдаа, cancel, race guard. |
| M03-06 | `/06-integration/` | Нэг goal хадгалах → refresh; жижиг browser тест. |

Base URL: `http://127.0.0.1:4173`. `Ctrl+C` нь өөрийн асаасан server-ийг зогсооно. Өөрийн P1 файлуудаа үзүүлэхдээ эхлээд тухайн server-ээ зогсоогоод `node .\course\examples\M03\server.cjs .\practice\P1` ажиллуул. Энэ горимд root нь P1, fixture endpoint-ууд хэвээр. Browser-ийн module import-д relative замаа өөрийн файлын бүтэцтэй тааруул.

## Local fixture-ийн гэрээ

`GET /api/tasks?q=...&mode=...` → JSON Task array. Query хоосон success үед хоёр demo ажил, `q=DOM` үед нэг. Тусгай `q=old` нь 600ms дараа «Хуучин хайлт», `q=new` нь 30ms дараа «Шинэ хайлт» өгнө; race-г давтан гаргах сургалтын утгууд.

`mode`: `success`, `empty`, `404`, `500`, `invalid-json`, `invalid-shape`. `GET /api/disconnect` нь зориуд socket тасалж network error гаргана. Fixture нь read-only; бусад method 405. Нууц/API key, public service, database хэрэггүй. Server нь зөвхөн 127.0.0.1-д listen хийнэ; production backend болгон ашиглахгүй.

## Автомат шалгалт

Node v24.13.1/npm 11.8.0, Playwright 1.58.2 дээр бэлтгэв.

```powershell
npm.cmd ci --prefix .\course\examples\M03 --ignore-scripts --cache .\course\examples\M03\.npm-cache
npm.cmd exec --prefix .\course\examples\M03 -- playwright install chromium
npm.cmd run verify --prefix .\course\examples\M03
```

`verify` нь тусдаа санамсаргүй port-той local server-ээ эхлүүлж, дуусаад хаадаг. Өмнө server асаах шаардлагагүй. Schema/storage adapter/Promise болон бодит Chromium-ийн зургаан example-ийг шалгана. Corrupt JSON, denied read/write нь зориудын error log-той; эцэст нь 8 PASS бүлэг гарна.

Жижиг goal-ийн тусдаа browser test:

```powershell
# Нэгдүгээр terminal: node .\course\examples\M03\server.cjs
# Хоёрдугаар terminal:
npm.cmd run test:example --prefix .\course\examples\M03
```

Default URL өөр бол хоёр дахь терминалд `$env:M03_BASE_URL = 'http://127.0.0.1:өөр-port'` гэж тааруул. `eventloop.cjs`-г `node .\course\examples\M03\04-async\eventloop.cjs` ажиллуулахад A/B/C/D гарна.

Өөрийн P1-ийн тест нь `practice/P1/e2e.mjs` бөгөөд тэр хавтасны package/lockfile-д ижил `playwright@1.58.2` dependency-тай байна. [M03-06-ийн P1 тохиргоо](../../lessons/M03/M03-06.md#өөрийн-p1-ийн-тестийг-ажиллуулах) нь эхлэх scaffold, суулгалт, хоёр терминалын cwd, base URL, өөрийн тестийн командтай. Эндэх `test:example` таны P1-ийн тестийг ажиллуулахгүй.

Бодитоор шалгасан: safe text/re-render; form trim/error/focus/span bubbling/Space; storage refresh/corrupt/raw preservation/reset; resolve/reject/finally/order; success/empty/404/500/bad JSON/bad shape/disconnect; abort ба abort ажиллахгүй нөхцөл дэх stale guard; goal-ийн keyboard/save/refresh.

Хязгаар: Firefox/WebKit, бодит storage quota/privacy бүх нөхцөл, screen reader-ийн хүнээр сонсох шалгалт, суралцагчийн P1, production security/hosting-ийг баталсангүй.

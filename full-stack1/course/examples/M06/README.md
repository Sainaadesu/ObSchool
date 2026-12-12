# M06 — Локал HTTP / Express / API test-ийн жижиг жишээ

Энэ нь заасан worked example; суралцагчийн бүтэн CRUD/P2/checkpoint-ийн шийдэл биш. Core Task `{id:number,title:string,done:boolean}`. Memory seed id 11 / 22; POST шинэserver id 23, done = false. GET list/detail + POST л бэлэн; PATCH/DELETE нь суралцагчийн ажил. Due date/priority/auth/DB ороогүй.

Repo root-оос dependencyгүй жишээ:

```powershell
node .\course\examples\M06\01-runtime.mjs
node .\course\examples\M06\01-blocking.mjs
node .\course\examples\M06\raw-server.mjs
```

Raw server localhost 4185; Ctrl+C-ээр зогсооно. Node runtime-д DOM байхгүй, async file read-ийн output-ийг хичээлд тайлбарласан. Brief CPU loop нь зөвхөн callback delay үзүүлэх demo, benchmark биш.

ESM API dependency суулгах ба start:

```powershell
Set-Location .\course\examples\M06
npm.cmd ci --ignore-scripts --cache ./.npm-cache
node .\02-express.mjs
```

Basic Express харьцуулалтын port 4184. Үүнийг Ctrl+C-ээр хаагаад `npm.cmd start` гэвэл хамгаалалттай жижиг API slice port 4186-д эхэлнэ. Бүх listener нь 127.0.0.1; зөвхөн dummy/local өгөгдөл хэрэглэ. `.env.example` зөвхөн PORT агуулна, `node --env-file=.env.example server.mjs` ашиглаж болно; existing environment ижил нэртэй бол давуу. `.env` Git-д орохгүй.

Өөр terminal-д:

```powershell
curl.exe -i "http://127.0.0.1:4186/api/tasks?sort=-id&limit=1&offset=0"
curl.exe -i "http://127.0.0.1:4186/api/tasks/11"
```

POST-ийг examples/M06 хавтсаас:

```powershell
curl.exe -i --request POST --header "Content-Type: application/json" --data-binary "@.\create-task.json" "http://127.0.0.1:4186/api/tasks"
```

Гэрээ: q(default хоосон,trim,max80), optional done(true|false), sort(id|-id), offset(default 0), limit(default 20,1–50). List `{success:true,data:[Task],error:null,pagination:{offset,limit,total}}`; detail/create paginationnull. Error `{success:false,data:null,error:{code,message},pagination:null}`. POST `{title}` л авна; unknownfields400. Status201+Location. Demo memory capacity100 →409; title давхардал зөвшөөрөгдөнө. Хязгаарын тоонууд нь сургалтын сонголт, бодит хүчин чадлын estimate биш.

Request pipeline: Helmet/header+requestId → IP бүрд 60 / минут limiter → JSON 1 KiB parser (compressionoff) → route schema → service → repository → response; error handler хамгийн сүүлд. Schema400, JSON400, body413, media415, limiter429, notfound404, гэнэтийнfailure500. Safe log нь requestId/method/route/status/code/errorType; rawbody/query/cookie/env/stack dump хийхгүй. Limiter memory нь олонprocess shared quota биш; auth/authorization нэмээгүй.

```powershell
npm.cmd test
npm.cmd run test:coverage
npm.cmd run lint
npm.cmd run format:check
npm.cmd run smoke
```

2026-10-30 бодит орчин: Node 24.13.1/npm 11.8.0; Express 5.3.0, Zod 4.6.7, express-rate-limit 8.7.2, Helmet 8.3.0, Vitest 5.0.5, ESLint 10.13.0, Prettier 3.9.10. Анхны functional RED: q=ном expected[11],received[11,22],exit1; final16 tests / 2 files pass (11 HTTP + 5 unit). Локал npm audit snapshot 0 vulnerabilities. Энэ нь бүх security эрсдэлийн баталгаа биш.

Coverage **src/**/*.mjs бүх 6 module**: statements99/100, branches45/46, functions32/33, lines90/91. Үзүүлэлт бүр80% босготой. Default console logger-ийн нэг мөр ба холбоотой default зам suite-д шууд дуудагдаагүй; denominator-оос хасаагүй. Test/config/dependency/runtime/raw/basic/server-launcher driver-ууд coverage-д ороогүй. Lint/format scope src/test/config. Smoke нь raw200/404, бодит процессын POST→list 3→restart→list 2-г шалгана. Browser E2E/DB/productionload/proxy/TLS/auth шалгаагүй.

Албан ёсны эх ба бүрэн Монгол тайлбар: [M06-01](../../lessons/M06/M06-01.md)-ээс эхэл. Жишээ ажилласан нь суралцагчийн checkpoint давсан гэсэн үг биш.

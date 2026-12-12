# Веб лавлахын таван агуулгын засвар

2026-11-12 · Төлөв: хэрэгжүүлсэн, локал жишээний шалгалт ба бие даасан review давсан.

10 цаг/долоо хоногийг агуулгын cap гэж үзсэн эсвэл түүнийг дутуу агуулгын шалтгаан гэж зарлаагүй. Зөвшөөрсөн таван бодит олдворыг эх хичээлд нь зассан. ID/зам, үндсэн H1/H2 гарчгууд хэвээр; README/master/catalog/root PROGRESS өөрчлөөгүй.

## Өөрчлөлтүүд

### 03:WEB01 · Truthy/falsy-ийн зөв хүрээ

Файл: `full-stack/01-javascript-core/02-operators-control-flow.md` (255 → 259 мөр).

0n/-0 болон legacy exception-ийг зөв хүрээнд тайлбарласан; Boolean хувиргалт, бизнес input validation ялгааг concrete0/"0" жишээнээс байгуулсан.

Ажилласан жишээ: Минут 0 хүчинтэй тэмдэглэл, хоосон array/object truthy гэсэн өөр жишээ.

Бие даах ажил: Зайтай нэр/0 минут/0n/null гэсэн шийдээгүй өөр кейс.

Шалгасан хил: MDN-ээр document.all-ийг тулгасан; browser exception-ийг ажиллуулаагүй.

### 03:WEB02 · HTTP response/body/cancellation зааг

Файл: `full-stack/02-async-javascript/06-fetch-api.md` (224 → 274 мөр).

204/HEAD parse алгасдаг, body өгөгдсөн эсэхийг truthiness-ээс салгасан helper; HTTP404/JSONparse/abort ялгах тайлбар.

Ажилласан жишээ: Synthetic Response JSON/204/malformed ба pre-abort жишээ; abort нь server rollback биш гэдгийг тайлбарласан.

Бие даах ажил: Зураг устгал 204, жагсаалтJSON, previewHTML ба cancel гэсэн шинэ fixture даалгавар.

Шалгасан хил: Loopback HTTP fixture-ээр actual Markdown helper-ийг шалгасан; browserCORS/React/realInternetAPI шалгаагүй.

### 03:WEB05 · Index selectivity ба executionStats

Файл: `full-stack/05-databases-mongodb/07-indexing-performance.md` (149 → 190 мөр).

Boolean index хэрэггүй/IXSCAN=хурдан/COLLSCAN=удаан/тогтмол 20 алхам гэсэн абсолют дүрмүүдийг нөхцөл/хэмжилтээр сольсон.

Ажилласан жишээ: 20 хүний 19:1 dataset; fresh local collection, forced scan/index ба unhinted planner comparison-ийн ажиллуулах загвар.

Бие даах ажил: 30 ажлын 15:15 ба ownerId+done шинэ query-д хэмжилтийн төлөвлөгөө.

Шалгасан хил: Dataset-ийн 19/1 арифметик Node-д батлагдсан; MongoDB/explain/planner/runtime хугацаа ажиллуулаагүй.

### 03:WEB12 · Reconnect ба history recovery

Файл: `full-stack/12-websockets-realtime/08-scaling-production.md` (235 → 295 мөр).

Fresh connection ба optional state recovery, delivery/order, stableid merge, max-seen ба confirmedcursor, history/live race-ийн хилийг тайлбарласан.

Ажилласан жишээ: 101/102/103 timeline; live103→history102/103→replay; input өөрчлөхгүй merge.

Бие даах ажил: 201–204, хоёр history page, давтагдсан page ба timeout-ийн шийдээгүй кейс.

Шалгасан хил: Pure merge Node-д батлагдсан; Socket.IO/DB/хоёрbrowser/authorization/runtime recovery батлаагүй.

### 03:WEB13 · GraphQL operation/transport/cache

Файл: `full-stack/13-graphql/06-advanced-graphql.md` (230 → 259 мөр).

Query HTTPGET/POST, mutationPOST, subscription implementation-definedWS/SSE; operation ба protocol-ийг ялгасан.

Ажилласан жишээ: Publicbook queryURL round-trip; personalizedfield нэмэхэд sharedcache эрсдэл; HTTP/CDN ба Apollo cache-ийн өөр давхарга.

Бие даах ажил: Publicevent/private ticket/SSE stream ба POST-onlyclient гэсэн шинэ шийдвэрийн хүснэгт.

Шалгасан хил: URL round-trip Node-д батлагдсан; GraphQL schema execution/WS/SSE/CDN/auth runtime шалгаагүй.

## Шалгалтын бодит нотолгоо

Node v24.13.1. Helper/merge/URL/Boolean кодыг өөр хуулбар бичиж орлуулахгүй, Markdown code fence-ээс уншиж assertions-д хэрэглэв. JSON report дотор дахин ажиллуулах яг script, command, SHA-256 before/after, backup path бий.

```powershell
$verification = (Get-Content -LiteralPath "learning/course-quality-review/implementation/web-fixes.json" -Raw | ConvertFrom-Json).verification.nodeScript
$verification | node --input-type=commonjs -
```

Анхны шалгалтаар хуучин backup helper-ийн 204DELETE нь SyntaxError өгч байсныг дахин гаргасан. Шинэ helper JSON/204/HEAD/404HTML/malformed+emptyJSON/false+0+nullbody/abort-ийн өмнө, явцад, body унших үе/бурууscheme гэсэн кейсүүдийг давсан. Энэ нь pre-editTDD хийсэн гэсэн түүхэн мэдэгдэл биш.

Boolean жишээнүүд,20 хүний 19:1 өгөгдлийн тоо, out-of-order/replay/empty immutable merge, GraphQL URL document/variables round-trip ба өөр ID-ийн URL тусдаа болох assertions давсан.

Literal Response/pre-abort/replay code block-уудын тайлбарласан гаралтыг мөн ажиллуулж баталсан. Windows CRLF-ийн улмаас эхний report replay code fence-ийг олж чадаагүйг harness-ийн LF/CRLF уншилтаар зассан; хичээлийн код энэ засвараар өөрчлөгдөөгүй.

H1/H2 гарчиг, balanced code fence, relative link-ийг шалгасан. Таван эх файл өөрчлөхийн өмнө root manifest-ийн hash ба `.obsidian/library-audit/content-first-2026-11-11/before/` хуулбартай таарч байсан.

Repository-wide `node full-stack/scripts/validate-curriculum.mjs` ажиллуулахад тухайн үеийн шинэ cloud03 лабораторид 12 гаднах олдвор гарсан (9 нь PowerShell `$()`-ийг холбоос гэж тоолсон false positive,3 нь шаардах heading). Таван веб файлд validator алдаа заагаагүй. Shared validator-ийг root эзэмшин засна; энэ тайлан repository-wide pass гэж мэдэгдээгүй.

## Шалгах үлдсэн хүрээ

- MongoDB/mongosh executionStats on isolatedlocalDB
- TwoSocket.IOclients with actualhistory/live overlap,pagefailure androompermissionrevoke
- ChosenGraphQLserver/client GET/POST,SSE/WS,auth andcachepolicy integration
- BrowserCORS anddocument.all exception ifclaimingbrowserruntime

Эдгээр runtime хүрээг хийгээгүйг хичээл бүрийн дэргэд ил бичсэн. DB/Redis install, paid service, public publish хийгээгүй. Суралцагчийн mastery/progress батлаагүй. Үлдсэн хүрээ нь илүү хүчтэй runtime claim хийхэд хэрэгтэй; таван заасан тайлбар/жишээ/шийдээгүй кейсийн агуулгыг хоосон үлдээгээгүй.

## Одоо нээж шалгасан эхүүд

- [Complete list;0n/-0/document.all](https://developer.mozilla.org/en-US/docs/Glossary/Falsy) — 2026-11-12.
- [Canceling a request;status handling](https://developer.mozilla.org/en-US/docs/Web/API/Fetch_API/Using_Fetch) — 2026-11-12.
- [Exceptions;JSON result](https://developer.mozilla.org/en-US/docs/Web/API/Response/json) — 2026-11-12.
- [No content after successfulDELETE](https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Status/204) — 2026-11-12.
- [Selectivity with many common values](https://www.mongodb.com/docs/manual/tutorial/create-queries-that-ensure-selectivity/) — 2026-11-12.
- [executionStats;query with/withoutindex](https://www.mongodb.com/docs/manual/tutorial/analyze-query-plan/) — 2026-11-12.
- [Ordering vs arrival;atmostonce;server-to-clientoffset](https://socket.io/docs/v4/delivery-guarantees/) — 2026-11-12.
- [Recovery not always successful;explicit configuration](https://socket.io/docs/v4/connection-state-recovery/) — 2026-11-12.
- [Transport-independent;WebSocket/SSE](https://graphql.org/learn/subscriptions/) — 2026-11-12.
- [Methods;GETquery/POSTmutation;cache/persisteddocuments](https://graphql.org/learn/serving-over-http/) — 2026-11-12.
- [Private/shared caches;personalizedresponse](https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/Caching) — 2026-11-12.

## Аудитын хүрээний сануулга

Originalweb audit28records remains targeted; remaining189lesson interiorranges not reread/exhaustively certified. Onlythese5affectedfullbodies reopened; reportdoesnotupgradeallcoursecoverage.

## Бие даасан review

`audit_extended_cloud_time` таван хичээлийн бүтэн эх, тайланг уншиж, JSON-д буй Node script-ийг дахин ажиллуулахад PASS болсон. Socket.IO хэсгийн «reconnect бүр auth дахин хийнэ» гэсэн unconditional тайлбарыг MEDIUM гэж олсон. 34-р мөрд fresh connection ба recovered connection-ийн `skipMiddlewares: true` exception, `false` policy, expiry/revocation/room шалгалтын ялгааг албан эхээр тулгаж засав. Reviewer зассан мөрийг дахин уншаад resolved гэж баталсан. Бусад CRITICAL/HIGH/MEDIUM олдвор мэдээлээгүй. Энэ review нь тайланд ил тод үлдээсэн DB/transport runtime шалгалтыг орлохгүй.

## Нэмэлт read-only A04 review-ийн хаалт

2026-11-12: root-ийн A04 quality-bridge-ийн дөрвөн эхийг өмнө бүтнээр уншиж өгсөн хоёр олдворын засварыг одоогийн мөрүүдээс дахин тулгав. HTTPError duration нь error body-г бүрэн унших биш status failure илрэх хүртэлх хэмжилт болохыг lesson/README/run limits ил болгосон. Тайлангийн `target` нь origin-only болж, path/query-г JSON-д гаргахгүй; URL-ийн нууцлалын баталгааны хилийг текстэд зөв ялгасан.

`C:\Python314\python.exe -B -X utf8 -m unittest discover -s learning/examples/A04/quality-bridge -p test_*.py`: **16 PASS**-ийг бие даан дахин гаргасан. Өөрийн ephemeral demo_server дээр synthetic path/query-тай хүсэлтээр target origin-only, JSON-д path/token байхгүй, failure-detection timing limit байгааг нэмэлт assertion-аар батлав. Хоёр олдвор resolved; A04 эх файлд өөрчлөлт хийгээгүй. Coverage/measured-demo-г root дахин гаргасан; энэ review тэдгээрийг шинээр хэмжсэн гэж мэдэгдээгүй.

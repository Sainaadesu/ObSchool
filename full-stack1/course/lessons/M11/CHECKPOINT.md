# M11 CHECKPOINT — P2-ийг нийтэд ажиллуулж, сэргээж чадах нь

Хүрээ: M11-01–05. Материал/жишээ бэлэн болсон нь суралцагчийн deploy чадвар батлагдсан гэсэн үг биш. AI таны өмнөөс account/payment/publish хийхгүйгээр requirement, configuration review, алдаа оношилгоонд тусалж болно; бодит хийсэн тусламжийг тэмдэглэнэ.

## Заавал гаргах бүтээл

Өөрийн P2-ийн шинэ clone-оос ажиллуулах README, public HTTPS demo, release evidence, runbook, backup-restore/rollback proof. Local TLS proxy эсвэл Dockerfile байгаагаар public deployment шаардлагыг нөхөхгүй.

Гүйцэтгэх дараалал: [M11-01](M11-01.md)-ийн орчин → [M11-02](M11-02.md)-ийн map/config бэлтгэл → [M11-03](M11-03.md)-ын өөрийн P2-ийн readiness/log/shutdown ба local/test шалгалт → [M11-04](M11-04.md)-ийн restore/rollback rehearsal → [M11-05](M11-05.md)-ын public release ба external HTTPS smoke. Доорх нь модулийн эцсийн шалгуурууд; бүгдийг M11-02-ын төгсгөлд аль хэдийн хийсэн байхыг шаардахгүй. Харин энэ checkpoint-д public HTTPS болон бусад зайлшгүй нотолгоо дутуу бол pending хэвээр үлдэнэ.

1. Dev/build/production command-ууд ялгаатай, runtime/lockfile/artifact version тодорхой. Linux path/case/permissions, process host/PORT/env зөв.
2. Docker-ийн local image/container дасгал гүйцэтгэсэн; volume ба DB persistence, backup-ийн ялгааг тайлбарласан. Engine unavailable байсан нь Docker-ийг хийсэн гэсэн оноо болохгүй; боломжтой орчинд дараа гүйцэтгэж нотолно.
3. Гаднаас хүрэх HTTPS URL, certificate hostname/expiry, frontend deep-link refresh, API prefix/same-origin routing, persistent DB холбоотой.
4. Production server secret browser bundle/log/repo-д байхгүй; Secure/HttpOnly/SameSite, trust proxy, CSRF/session store/expiry нь M09-ийн бодлоготой нийцсэн.
5. Deployment pipeline шалгасан commit/artifact-тай холбоотой; migration зохицуулсан, startup seed/reset байхгүй; health/readiness, sanitized request log, shutdown бодит шалгалттай.
6. Backup-аас **өөр test DB-д** restore хийж data/constraint/sequence, session expiry-ийн сонгосон бодлогыг баталсан. Архив файл байгаагаар restore тэнцэхгүй.
7. Code rollback smoke ба DB compatibility/recovery шийдвэр тусдаа; restore-ийн data loss window, retention/expiry тодорхой.
8. Live login/create/refresh/logout, unauthorized/expired session, process restart-ийн data ба session бодлого; нэг алдааг log-оос мөрдөж зассан.
9. Өөр хүн/шинэ орчин README-г дагаж ажиллуулсан нотолгоо; provider-ийн current quota/зардал/expiry, зогсоох/backup/export route runbook-д байна.

## Шалгах кейсүүд

| Кейс | Expected |
|---|---|
| Env дутуу/port буруу | Startup fail-fast, тодорхой error; secret утга хэвлэхгүй. |
| Process ассан ч DB unavailable | Probe policy-д нийцсэн readiness; public body generic, developer-д хэрэгтэй log. |
| Frontend deep route refresh | SPA HTML; `/api/...` дээр JSON/зохих status, HTML fallback биш. |
| Cookie/proxy HTTPS | Secure-г сулруулалгүй login; cookie value report-д ороогүй. |
| API restart | Task data хэвээр; session policy тодорхой, expired/revoked session зөвшөөрөгдөхгүй. |
| Inflight request + shutdown | Шинэ ажил/drain policy, cleanup, хязгаартай хугацаа; pool leak байхгүй. |
| Backup snapshot-оос restore | Өөр DB identity; exact data ба schema/constraint/sequence шалгагдсан. |
| v2→v1 code rollback | Хуучин behavior ажиллах; DB schema compatible эсэхийг нотолсон, автоматаар data reverse хийсэн гэж таагаагүй. |
| Log дээр request хайх | Request ID-аар нэг actual failure олж, fix+regression баримттай. |
| Provider expiry/quota | Шалгасан өдөр/эх, persistence/backup/үнэний шийдвэр, хэрэггүй service-ээ зогсоох арга. |

Шилжүүлэлтийн шинэ ажил: шинэ release-д nullable metadata багана нэмэх migration төлөвлөж, хуучин/шинэ process хоёул уншиж чадахыг test/staging дээр шалга; дараа хуучин artifact руу rollback smoke хий. Бүтэн шийдэл өгөхгүй. Data устгах migration хийх шаардлагагүй.

## Үнэлгээ ба нөхөх

Дөрвөн үзүүлэлт тус бүр 0–2: тайлбар, хэрэгжүүлэлт, алдаа засалт, шилжүүлэлт. Нийт ≥7/8, хэрэгжүүлэлт/шилжүүлэлт тус бүр2, аль ч0 биш, дээрх бүх зайлшгүй гарц хангагдсан. Public HTTPS, secret, DB persistence, authorization/session, restore/data integrity унавал нийт оноогоор нөхөхгүй.

- Process/build/Docker зааг → M11-01.
- DNS/TLS/proxy/cookie/provider → M11-02 + M09.
- Pipeline/readiness/log/shutdown → M11-03.
- Restore/rollback/schema compatibility → M11-04.
- Smoke/runbook/session policy/зардал → M11-05.

```text
ID: M11 CHECKPOINT
P2 repo/commit/artifact; public HTTPS URL:
Local ба external test-ийн тус тусын бодит дүн:
DB/schema, backup archive version, restore target ба validation:
Request ID-аар олсон bug, fix/regression:
README шинэ орчны нотолгоо:
Provider эх/огноо/зардал-limit/expiry:
Тусламж авсан хэсэг:
Тайлбар/хэрэгжүүлэлт/debug/transfer: _ / _ / _ / _
Үлдсэн зайлшгүй шалгуур:
Дараагийн ID: M12-01 (бүх шалгуур давагдсан үед)
```

Account/хостингийн төлбөр шаардсан хэсэг боломжгүй бол түүнийг pending гэж үнэн тэмдэглэ; localhost-ийг public demo гэж нэрлэж босго бууруулахгүй. Тусламжтай хэсгийг шинэ ойролцоо ажлаар бие даан батална.

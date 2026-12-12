# W6 — суралцагчийн бөглөх review ба release баримт

Энэ нь specification/template; W6-ийн app, CI эсвэл deploy-ийн бэлэн шийдэл биш.
Хоосон, `pending`, `unknown`, `not performed` гэсэн утгыг бодит нотолгоогүйгээр PASS болгохгүй.

## Design review

- Хэн ямар ажлаа дуусгах вэ? Бодит эх үү, ил тод зохиомол scenario юу?
- Гол домэйн invariant, source/version, component/data ownership.
- API/UI/pipeline урсгал ба trust boundary.
- Хоёр design option: correctness, operations, performance, cost, migration.
- AI hypothesis: keyword baseline, candidate prototype, dev/heldout/regression.
- AI ашиггүй бол хассан нотолгоо; хэрэгтэй бол access/grounding/abstention gate.

## Зорилго ба нотолгооны хүснэгт

| Шаардлага | Урьдчилан тогтоосон босго | Орчин/оролт | Command/commit | Бодит үр дүн | Хил |
|---|---|---|---|---|---|
| Correctness/integrity | | | | | |
| Two-user permission | | | | | |
| Concurrency/idempotency | | | | | |
| Data reconciliation | | | | | |
| Coverage scope | | | | | |
| Latency/throughput/errors | | | | | |
| AI quality/cost or decline | | | | | |
| Separate restore/RPO/RTO | | | | | |

## CI ба release төлөвлөгөө

- PR event → fresh runner → locked dependencies → unit/integration/E2E → reports.
- Fail үед release үүсэхгүй байх dependency.
- Immutable artifact ID/commit, schema/config compatibility, migration.
- Тусгаарласан local rehearsal; live CI run холбоос байвал тусад нь.
- Publish/cloud/spend зөвшөөрсөн хүрээ; одоо хэрэгжээгүй бол pending.

## Runbook ба failure drill

- Start/health/stop; хэрэгтэй env variable-ийн нэр, secret утгагүй.
- Шинж тэмдэг → эхний нотолгоо → command → шийдвэр → сэргээх → тулгах.
- Before-commit failure; after-commit response loss; source change; model timeout.
- Backup target ба restore target-ийг тусад нь нэрлэ; үндсэн DB reset хийхгүй.
- Зогсоох нөхцөл, хамгаалах өгөгдөл, regression нэмэх алхам.

## Хөндлөн review ба хамгаалалт

- Reviewer хүн/AI, огноо, уншсан хүрээ, санал, засварын diff.
- Хүн олдоогүй бол түүнийг AI review-ээр орлуулахгүй; pending гэж бич.
- Шинэ requirement, өөрийн тайлбар, тусламжтай/бие даасан хэсэг.
- License/attribution/privacy, хэмжээгүй live хязгаар, дараагийн maintenance ажил.

# Cloud нэмэлт лабораториудын суулт ба давтлага

2026-11-12. Анхны лавлах нэгжүүдийн дараа нэмэлтийг хэрэглэнэ. Нэг мөр нь нэг жижиг нотолгоо; хугацаа/суултын тоо агуулгын cap биш. VM/K8s/Docker/Terraform боломжгүй бол actual runtime pending үлдэнэ.

## CLOUD-01-05

[05 — Тусгаар VM-ийн snapshot, restore ба clone-ийг шалгах](01-virtualization-basics/05-isolated-snapshot-lab.md)

| Суулт | Унших яг хэсэг | Нэг жижиг ажил | Зогсох хил |
| --- | --- | --- | --- |
| 1 | `1. Юуг буцааж байна вэ?` → `3. Багшийн ажилласан загвар` | Snapshot ямар state агуулж, ямар гаднах өгөгдөл агуулахгүйг model-оор мөрд. | Тухайн expected/actual ба үлдсэн ганц ажил тодорхой бол үргэлжилнэ; орчин байхгүйг PASS гэж орлуулахгүй. |
| 2 | `4. Бодит VM дээр чиглүүлсэн ажил` → `4. Бодит VM дээр чиглүүлсэн ажил` | Зөвхөн өөрийн тусгаар VM дээр snapshot→өөрчлөлт→restore/clone trace хий. | Тухайн expected/actual ба үлдсэн ганц ажил тодорхой бол үргэлжилнэ; орчин байхгүйг PASS гэж орлуулахгүй. |
| 3 | `5. Дадлага ба өөрийгөө шалгах — шинэ нөхцөл` → `5. Дадлага ба өөрийгөө шалгах — шинэ нөхцөл` | Өөр өөр төлөвтэй шинэ кейст backup ба snapshot-ийн ялгааг шалга. | Тухайн expected/actual ба үлдсэн ганц ажил тодорхой бол үргэлжилнэ; орчин байхгүйг PASS гэж орлуулахгүй. |
| 4 | `6. Шалгуур ба суулт` → `6. Шалгуур ба суулт` | UUID/disk chain/restore/checksum ба ажиллуулаагүй хилийн нотолгоо цуглуул. | Тухайн expected/actual ба үлдсэн ганц ажил тодорхой бол үргэлжилнэ; орчин байхгүйг PASS гэж орлуулахгүй. |

**Дараагийн сэргээн саналт:** Snapshot ямар state агуулж, ямар гаднах өгөгдөл агуулахгүйг model-оор мөрд. Код/тэмдэглэлгүй тайлбарла.

**Хожмын өөр кейс:** UUID/disk chain/restore/checksum ба ажиллуулаагүй хилийн нотолгоо цуглуул. Бодит огноог оролдлогын дараа сонгоно.

**Hint ба дуусах хил:** эхлээд объект/орчныг тань → нэг өөрчлөлтийн input/output trace → яг тэр механизмыг шинэ кейст хэрэглэ. Snapshot/clone-ийн state ба хамаарах disk chain, guest шалгалт, гадаад өгөгдлийн хязгаар; model PASS-г VM runtime гэж нэрлэхгүй.

## CLOUD-02-05

[05 — Хаяг, төхөөрөмжийн хүсэлт, migration-ийн тоон мөр](02-cpu-memory-io/05-page-device-migration-lab.md)

| Суулт | Унших яг хэсэг | Нэг жижиг ажил | Зогсох хил |
| --- | --- | --- | --- |
| 1 | `1. Хаягийн тоог хуваах` → `2. Багшийн ажилласан fixture` | Виртуал хаягийг page/offset-д хувааж, permission/missing кейст physical хаяг зохиохгүй. | Тухайн expected/actual ба үлдсэн ганц ажил тодорхой бол үргэлжилнэ; орчин байхгүйг PASS гэж орлуулахгүй. |
| 2 | `3. CPU ба device хүсэлтийн зам` → `3. CPU ба device хүсэлтийн зам` | Device хүсэлтийн full/PV/passthrough зам ба VM exit-ийн шалтгааныг зур. | Тухайн expected/actual ба үлдсэн ганц ажил тодорхой бол үргэлжилнэ; орчин байхгүйг PASS гэж орлуулахгүй. |
| 3 | `4. Pre-copy-г тоогоор бодох` → `4. Pre-copy-г тоогоор бодох` | Dirty-rate/bandwidth-ийн нэгжтэй pre-copy trace-г бодож convergence-ийн нөхцөлийг ялга. | Тухайн expected/actual ба үлдсэн ганц ажил тодорхой бол үргэлжилнэ; орчин байхгүйг PASS гэж орлуулахгүй. |
| 4 | `5. Дадлага ба өөрийгөө шалгах — өөр өгөгдөл, өөр шийдвэр` → `6. Шалгуур, суулт, хязгаар` | Өөр address/migration нөхцөлд шийдвэр ба үлдсэн runtime gate-ээ хамгаал. | Тухайн expected/actual ба үлдсэн ганц ажил тодорхой бол үргэлжилнэ; орчин байхгүйг PASS гэж орлуулахгүй. |

**Дараагийн сэргээн саналт:** Виртуал хаягийг page/offset-д хувааж, permission/missing кейст physical хаяг зохиохгүй. Код/тэмдэглэлгүй тайлбарла.

**Хожмын өөр кейс:** Өөр address/migration нөхцөлд шийдвэр ба үлдсэн runtime gate-ээ хамгаал. Бодит огноог оролдлогын дараа сонгоно.

**Hint ба дуусах хил:** эхлээд объект/орчныг тань → нэг өөрчлөлтийн input/output trace → яг тэр механизмыг шинэ кейст хэрэглэ. Offset ба permission, device request/VM exit, dirty-rate тооцоо ба convergence; тоон fixture-ийг actual live migration гэж нэрлэхгүй.

## CLOUD-03-06

[06 — Контейнер солигдоход өгөгдөл үлдэх ба нөөцөөс сэргээх](03-containers-docker/06-persistence-recovery-lab.md)

| Суулт | Унших яг хэсэг | Нэг жижиг ажил | Зогсох хил |
| --- | --- | --- | --- |
| 1 | `1. Зорилго — яг юуг шалгах вэ?` → `3. Тусгаарласан сургалтын орчин` | Project/volume/port/PG18 mount ба шинэ target-ийн gate-ийг шалга. | Тухайн expected/actual ба үлдсэн ганц ажил тодорхой бол үргэлжилнэ; орчин байхгүйг PASS гэж орлуулахгүй. |
| 2 | `4. Багшийн worked example: хоёр мөр → шинэ контейнер` → `4. Багшийн worked example: хоёр мөр → шинэ контейнер` | Хоёр synthetic мөрийг контейнер recreate-ийн өмнө/дараа ordered rows-аар тулга. | Тухайн expected/actual ба үлдсэн ганц ажил тодорхой бол үргэлжилнэ; орчин байхгүйг PASS гэж орлуулахгүй. |
| 3 | `5. Archive-ийг контейнерээс тусад нь гаргах` → `6. Шинэ volume-д сэргээж агуулгыг тулгах` | Custom archive-г source-оос тусад нь хадгалж, шинэ volume/DB-д restore хийгээд агуулгыг шалга. | Тухайн expected/actual ба үлдсэн ганц ажил тодорхой бол үргэлжилнэ; орчин байхгүйг PASS гэж орлуулахгүй. |
| 4 | `7. Дадлага ба өөрийгөө шалгах — хариуг энд өгөөгүй` → `8. Үнэлгээ, суултын хил, хадгалах нотолгоо` | Өөрчилсөн schema/identity/data кейст өөрийн restore evidence ба хязгаараа гарга. | Тухайн expected/actual ба үлдсэн ганц ажил тодорхой бол үргэлжилнэ; орчин байхгүйг PASS гэж орлуулахгүй. |

**Дараагийн сэргээн саналт:** Project/volume/port/PG18 mount ба шинэ target-ийн gate-ийг шалга. Код/тэмдэглэлгүй тайлбарла.

**Хожмын өөр кейс:** Өөрчилсөн schema/identity/data кейст өөрийн restore evidence ба хязгаараа гарга. Бодит огноог оролдлогын дараа сонгоно.

**Hint ба дуусах хил:** эхлээд объект/орчныг тань → нэг өөрчлөлтийн input/output trace → яг тэр механизмыг шинэ кейст хэрэглэ. PG18 data mount зөв, recreate дараах хадгалалт, source-оос тусдаа шинэ restore target, ordered content/constraints; config PASS нь Docker runtime биш.

## CLOUD-04-05

[05 — Нэг namespace-д probe, алдаа, rollout-ийг шалгах](04-orchestration-kubernetes/05-namespace-fault-rollout-lab.md)

| Суулт | Унших яг хэсэг | Нэг жижиг ажил | Зогсох хил |
| --- | --- | --- | --- |
| 1 | `1. Объект ба хүсэлтийн зам` → `3. Багшийн manifest` | Context/namespace/identity gate ба resource/probe/service manifest-аа мөрд. | Тухайн expected/actual ба үлдсэн ганц ажил тодорхой бол үргэлжилнэ; орчин байхгүйг PASS гэж орлуулахгүй. |
| 2 | `4. Deploy → ажиглах → хүсэлт` → `5. Багшийн алдаа: муу image → rollback` | Өөрийн namespace-д deploy/request, муу image-ийн алдаа ба rollout undo-г шалга. | Тухайн expected/actual ба үлдсэн ганц ажил тодорхой бол үргэлжилнэ; орчин байхгүйг PASS гэж орлуулахгүй. |
| 3 | `6. Чиглүүлсэн оношилгоо` → `7. Эрх, Secret, PVC-ийн хил` | Pending/readiness/service алдааг events/selector/endpoints/log-оор ялга; RBAC/PVC хилээ тэмдэглэ. | Тухайн expected/actual ба үлдсэн ганц ажил тодорхой бол үргэлжилнэ; орчин байхгүйг PASS гэж орлуулахгүй. |
| 4 | `8. Дадлага ба өөрийгөө шалгах — өөр fault` → `9. Шалгуур, суулт, cleanup` | Шинэ fault-ийн trace, recovery, scoped cleanup ба үлдсэн live gate-ээ өөрөө гарга. | Тухайн expected/actual ба үлдсэн ганц ажил тодорхой бол үргэлжилнэ; орчин байхгүйг PASS гэж орлуулахгүй. |

**Дараагийн сэргээн саналт:** Context/namespace/identity gate ба resource/probe/service manifest-аа мөрд. Код/тэмдэглэлгүй тайлбарла.

**Хожмын өөр кейс:** Шинэ fault-ийн trace, recovery, scoped cleanup ба үлдсэн live gate-ээ өөрөө гарга. Бодит огноог оролдлогын дараа сонгоно.

**Hint ба дуусах хил:** эхлээд объект/орчныг тань → нэг өөрчлөлтийн input/output trace → яг тэр механизмыг шинэ кейст хэрэглэ. Зөв context/namespace, rollout/probe/service fault ялгалт, restore/cleanup; offline YAML/kustomize нь API admission/scheduling/runtime биш.

## CLOUD-05-05

[05 — Хүсэлтийн зам ба хадгалалтын contract-ийг шалгах](05-network-storage-virt/05-network-storage-contract-lab.md)

| Суулт | Унших яг хэсэг | Нэг жижиг ажил | Зогсох хил |
| --- | --- | --- | --- |
| 1 | `1. Нэрээс process хүртэл` → `2. Багшийн оношилгооны model` | Name lookup/route/filter/NAT/listener гэсэн өөр өөр алдааг model-оор ялга. | Тухайн expected/actual ба үлдсэн ганц ажил тодорхой бол үргэлжилнэ; орчин байхгүйг PASS гэж орлуулахгүй. |
| 2 | `3. Local loopback дээр бодитоор ажиглах жижиг ажил` → `3. Local loopback дээр бодитоор ажиглах жижиг ажил` | Зөвхөн loopback дээр бодит resolver/socket/HTTP-ийн ажиглалтаа хязгаартай тайлбарла. | Тухайн expected/actual ба үлдсэн ганц ажил тодорхой бол үргэлжилнэ; орчин байхгүйг PASS гэж орлуулахгүй. |
| 3 | `4. Хадгалалт: объект ба үйлдлийг ялгах` → `5. NAS/SAN-ийг зөв сонгох` | Block/file/object ба DAS/NAS/SAN-ийн contract/failure сонголтыг workload-той холбо. | Тухайн expected/actual ба үлдсэн ганц ажил тодорхой бол үргэлжилнэ; орчин байхгүйг PASS гэж орлуулахгүй. |
| 4 | `6. Дадлага ба өөрийгөө шалгах — өөр workload` → `7. Шалгуур ба суулт` | Өөр workload-д diagnostic ба storage decision memo-г нотолгоотой хамгаал. | Тухайн expected/actual ба үлдсэн ганц ажил тодорхой бол үргэлжилнэ; орчин байхгүйг PASS гэж орлуулахгүй. |

**Дараагийн сэргээн саналт:** Name lookup/route/filter/NAT/listener гэсэн өөр өөр алдааг model-оор ялга. Код/тэмдэглэлгүй тайлбарла.

**Хожмын өөр кейс:** Өөр workload-д diagnostic ба storage decision memo-г нотолгоотой хамгаал. Бодит огноог оролдлогын дараа сонгоно.

**Hint ба дуусах хил:** эхлээд объект/орчныг тань → нэг өөрчлөлтийн input/output trace → яг тэр механизмыг шинэ кейст хэрэглэ. OS name lookup-г заавал DNS packet гэж үзэхгүй; route/NAT/filter/listener-ийн нотолгоо тусдаа; storage API/failure contract ба сонголтын учир ил.

## CLOUD-06-05

[05 — Нэг workload-ийн хариуцлага ба нэгжтэй зардал](06-cloud-models/05-responsibility-cost-lab.md)

| Суулт | Унших яг хэсэг | Нэг жижиг ажил | Зогсох хил |
| --- | --- | --- | --- |
| 1 | `1. Cloud нэртэй бүх зүйл ижил contract биш` → `2. Багшийн хоёр хувилбар` | NIST traits ба provider/customer хариуцлагыг хоёр өөр contract дээр ялга. | Тухайн expected/actual ба үлдсэн ганц ажил тодорхой бол үргэлжилнэ; орчин байхгүйг PASS гэж орлуулахгүй. |
| 2 | `3. Нэгжийг эхэлж тогтоо` → `4. Багшийн тооцоог replay хийх` | Synthetic rates-ийн unit×usage, fixed/variable ба давхар тооллыг гараар тулга. | Тухайн expected/actual ба үлдсэн ганц ажил тодорхой бол үргэлжилнэ; орчин байхгүйг PASS гэж орлуулахгүй. |
| 3 | `5. Чиглүүлсэн decision memo` → `5. Чиглүүлсэн decision memo` | Өөр assumption хувилбараар decision memo-ийн дүгнэлт өөрчлөгдөх нөхцөлийг бич. | Тухайн expected/actual ба үлдсэн ганц ажил тодорхой бол үргэлжилнэ; орчин байхгүйг PASS гэж орлуулахгүй. |
| 4 | `6. Дадлага ба өөрийгөө шалгах — өөр нөхцөл` → `7. Шалгуур ба суулт` | Шинэ workload-д зардал/эрсдэл/хариуцлага ба дутуу мэдээллийг хамгаал. | Тухайн expected/actual ба үлдсэн ганц ажил тодорхой бол үргэлжилнэ; орчин байхгүйг PASS гэж орлуулахгүй. |

**Дараагийн сэргээн саналт:** NIST traits ба provider/customer хариуцлагыг хоёр өөр contract дээр ялга. Код/тэмдэглэлгүй тайлбарла.

**Хожмын өөр кейс:** Шинэ workload-д зардал/эрсдэл/хариуцлага ба дутуу мэдээллийг хамгаал. Бодит огноог оролдлогын дараа сонгоно.

**Hint ба дуусах хил:** эхлээд объект/орчныг тань → нэг өөрчлөлтийн input/output trace → яг тэр механизмыг шинэ кейст хэрэглэ. Зардлын мөр бүр rate/unit/usage ба assumption-тай, omitted costs ил; зохиомол rates-ийг одоогийн үнэ гэж хэлэхгүй; responsibility matrix contract-тай нийцнэ.

## CLOUD-07-05

[05 — Давхар event, durable effect ба IaC state review](07-cloud-practice/05-durable-event-iac-lab.md)

| Суулт | Унших яг хэсэг | Нэг жижиг ажил | Зогсох хил |
| --- | --- | --- | --- |
| 1 | `1. Delivery ID ба business key` → `3. Гаралтын учрыг тайлбарлах` | Delivery ID/business key ялгаж, шинэ process-ийн duplicate/fault/conflict ба atomic effect-ийг мөрд. | Тухайн expected/actual ба үлдсэн ганц ажил тодорхой бол үргэлжилнэ; орчин байхгүйг PASS гэж орлуулахгүй. |
| 2 | `4. Чиглүүлсэн ажил — нэг boundary-г нөхөх` → `4. Чиглүүлсэн ажил — нэг boundary-г нөхөх` | Нэг input boundary-г өөрчилж rollback/replay-ийн тестийг өөрөө гарга. | Тухайн expected/actual ба үлдсэн ганц ажил тодорхой бол үргэлжилнэ; орчин байхгүйг PASS гэж орлуулахгүй. |
| 3 | `5. IaC-д гурван өөр төлөв бий` → `6. Terraform суусан үед л хийх local lifecycle` | Config/state/actual resource ба validate/plan/apply/drift/restore-ийн lifecycle-г local gate-тай холбо. | Тухайн expected/actual ба үлдсэн ганц ажил тодорхой бол үргэлжилнэ; орчин байхгүйг PASS гэж орлуулахгүй. |
| 4 | `7. Дадлага ба өөрийгөө шалгах — өөр effect ба drift` → `8. Шалгуур, суулт, live gate` | Өөр effect ба drift/replacement кейст өөрийн шийдвэр, backup/cleanup ба live gate-г гарга. | Тухайн expected/actual ба үлдсэн ганц ажил тодорхой бол үргэлжилнэ; орчин байхгүйг PASS гэж орлуулахгүй. |

**Дараагийн сэргээн саналт:** Delivery ID/business key ялгаж, шинэ process-ийн duplicate/fault/conflict ба atomic effect-ийг мөрд. Код/тэмдэглэлгүй тайлбарла.

**Хожмын өөр кейс:** Өөр effect ба drift/replacement кейст өөрийн шийдвэр, backup/cleanup ба live gate-г гарга. Бодит огноог оролдлогын дараа сонгоно.

**Hint ба дуусах хил:** эхлээд объект/орчныг тань → нэг өөрчлөлтийн input/output trace → яг тэр механизмыг шинэ кейст хэрэглэ. Persistent key scope/payload conflict, effect+receipt нэг transaction, шинэ process replay ба restore; Terraform model/static-г CLI/cloud runtime гэж нэрлэхгүй.

## CLOUD-08-05

[05 — Эрх, ачаалал, сэргээх ажиллагааны dossier](08-security-performance-review/05-security-load-recovery-dossier.md)

| Суулт | Унших яг хэсэг | Нэг жижиг ажил | Зогсох хил |
| --- | --- | --- | --- |
| 1 | `1. Хил ба prerequisite` → `2. Багшийн бүтэн ажиллах жишээ` | Read-only loopback workload ба fixture identity/owner deny/secret boundary-г мөрд. | Тухайн expected/actual ба үлдсэн ганц ажил тодорхой бол үргэлжилнэ; орчин байхгүйг PASS гэж орлуулахгүй. |
| 2 | `3. Хэмжүүрийг зөв унших` → `4. Recovery ба RPO/RTO` | Raw elapsed/status/error, workload/capacity ба шинэ target restore/RPO/RTO-г ялга. | Тухайн expected/actual ба үлдсэн ганц ажил тодорхой бол үргэлжилнэ; орчин байхгүйг PASS гэж орлуулахгүй. |
| 3 | `5. Secret, image ба incident review` → `5. Secret, image ба incident review` | Least privilege, image/secret ба incident-ийн шийдвэрийг evidence-тэй шалга. | Тухайн expected/actual ба үлдсэн ганц ажил тодорхой бол үргэлжилнэ; орчин байхгүйг PASS гэж орлуулахгүй. |
| 4 | `6. Дадлага ба өөрийгөө шалгах — өөр fault, өөр load` → `7. Шалгуур ба суулт` | Шинэ fault/load-ийн өөрийн dossier; GET load-г олон writer-ийн integrity proof болгохгүй. | Тухайн expected/actual ба үлдсэн ганц ажил тодорхой бол үргэлжилнэ; орчин байхгүйг PASS гэж орлуулахгүй. |

**Дараагийн сэргээн саналт:** Read-only loopback workload ба fixture identity/owner deny/secret boundary-г мөрд. Код/тэмдэглэлгүй тайлбарла.

**Хожмын өөр кейс:** Шинэ fault/load-ийн өөрийн dossier; GET load-г олон writer-ийн integrity proof болгохгүй. Бодит огноог оролдлогын дараа сонгоно.

**Hint ба дуусах хил:** эхлээд объект/орчныг тань → нэг өөрчлөлтийн input/output trace → яг тэр механизмыг шинэ кейст хэрэглэ. Алдааны latency бодитоор хэмжигдсэн, errors тусдаа; read-only load-ийн хил ил, RPO/RTO ба source/restore content тулгалт, permission/secret negative кейс; production SLO амлахгүй.

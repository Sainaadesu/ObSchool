# ARCH — Системийн архитектур ба дизайн

[Нэгдсэн зам](../../README.md) · [Эхүүд](SOURCES.md) · [Үнэлгээ](../../ASSESSMENT.md)

Төлөвлөгөө · 2026-11-11. **10 нэгж, 30–50 цаг.** Цаг нь зохиогчийн баримжаа. Энэ нь бэлэн architecture approval эсвэл production ажиллагааны баталгаа биш.

## Тогтвортой асуудал

Нэг хүн локал номын сангаа уншдаг байснаа хэдэн хүн хүсэлт илгээдэг веб үйлчилгээ болгохоор төсөөлье. Ямар өгөгдөл, хэнд, хэр хурдан, алдаа гарвал ямар алдагдалтайгаар үйлчлэх вэ? Эхлээд нэг process ба нэг database-ийн загвар гаргана. Дараа нь хэмжсэн эсвэл тодорхой бичсэн ачааллын шаардлагаар л cache/queue/replica нэмэх эсэхээ шийднэ.

Энэ бол зохиомол сургалтын өргөтгөл; одоогийн хувийн Obsidian vault-ийг нийтийн үйлчилгээ болгох зөвшөөрөл биш. Зорилго нь архитектурын сонголтоо шаардлага, өгөгдөл, failure ба өртгөөр хамгаалах чадвар. Microservice нэр цээжлэх эсвэл хэмжээ үл мэдэх системд “хамгийн сайн” зураг зурахыг төгсөх шалгуур болгохгүй.

## Эхлэх чадвар

- [C04](../../../lessons/C04/C04-02.md): HTTP, latency, process/network boundary.
- [C05](../../../lessons/C05/C05-02.md): schema, constraint, transaction, index ба query-ийн суурь.
- [C08](../../../lessons/C08/C08-03.md): ажилладаг API/database урсгал; эрхтэй хоёр хэрэглэгчийн өгөгдөл тусгаарлах.
- [C10](../../../lessons/C10/C10-01.md), [C11](../../../lessons/C11/C11-01.md): тест, алдаа, log, deploy/restore-ийн үндсэн чадвар. Мэдэхгүй бол холбогдох нэгжээр нөхнө; бүх хуучин модулийг давхар үзүүлэхгүй.
- Хувь, нэгж шилжүүлэх, rate × time, байт/хадгалалтын тооцоо. Формулын өмнө 1 request-ийн бодит урсгал ба хэмжилтийн boundary-г тогтооно.

## Заах арга

Нэг хэрэглэгчийн ажил → data flow → хэмжиж болох шаардлага → хамгийн энгийн загвар → failure scenario → хэмжилт → өөрчлөх шийдвэр гэсэн давталттай. Багш нэг хувилбарын давуу/сул талыг үзүүлээд суралцагч өөр ачааллын нөхцөлд сонголтоо хамгаална.

Ачаалал ба үнэ бодит хэмжилт үү, зохиомол assumption уу гэдгийг хүснэгтэд ялгана. Architecture decision record-д сонгосон/сонгоогүй хувилбар, буцаах нөхцөл, хадгалалтын/аюулгүй байдлын үр дагаврыг бичнэ. Хийсвэр зураг ба executable prototype-ийн шалгалт тусдаа байна.

## Нэгжүүд

| ID | Гол ойлголт | Заах үйлдэл | Өөрийн ажил ба нотолгоо | Цаг |
| --- | --- | --- | --- | --- |
| ARCH-01 | Хэрэгцээ, boundary, quality attributes | Нэг ном олох/захиалах урсгалын хэрэглэгч ба өгөгдлийг зурна | Functional/nonfunctional шаардлага, scope, assumption, acceptance | 3–5 |
| ARCH-02 | Ачаалал, latency, capacity | Request/секунд, concurrent ажил, payload/хадгалалтыг нэгжтэй тооцно | Хоёр зохиомол workload, хэмжих төлөвлөгөө, тооцооны хязгаар | 3–5 |
| ARCH-03 | Энгийн architecture ба interface | Нэг app/DB хувилбарт component ба request boundary тогтооно | Context/component/data-flow зураг, API гэрээ, ADR | 3–5 |
| ARCH-04 | Data model, transaction, consistency | Нэг захиалга давхар ирэхэд data invariant хаана хамгаалагдахыг харуулна | Schema/constraint, transaction boundary, permission matrix | 3–5 |
| ARCH-05 | Cache, queue, async workflow | Read cache хуучрах, job давхцах түүхээр үнэ цэнийг нь шалгана | Cache invalidation/TTL эсвэл queue retry-ийн нэг сонголт ба тест | 3–5 |
| ARCH-06 | Replication, partitioning, scaling | Node/өгөгдөл нэмэхэд шинэ bottleneck ба failure point хаана үүсэхийг зурна | Нэг scale хувилбарын нөхцөл, consistency/failure trade-off | 3–5 |
| ARCH-07 | Reliability, recovery, observability | Service SLI/SLO ба backup/restore-г хэрэглэгчийн үр дүнтэй холбож үзүүлнэ | Хэмжүүр/alert, restore rehearsal-ийн төлөвлөгөө, failure matrix | 3–5 |
| ARCH-08 | Security, privacy, accessibility, cost | Data flow бүрийн trust boundary, хүний хэрэглэх урсгал, өртгийн хүчин зүйлийг тулгана | Threat/permission/өгөгдөл хадгалах дүрэм, keyboard урсгал, зардлын хувьсагч | 3–5 |
| ARCH-09 | Prototype ба хэмжилт | Хамгийн тодорхой bottleneck/failure таамаглалыг жижиг executable загвараар туршина | Команд, хэмжилт, environment, ажигласан ба туршаагүй хүрээ | 3–5 |
| ARCH-10 | Architecture review ба шинэ нөхцөл | Өмнөх баримт/прототипийг нэгтгээд workload эсвэл data-loss шаардлагыг солино | Зураг, ADR, нотолгоо, шинэчилсэн шийдвэр, дараах давтлага | 3–5 |

10 × 3–5 = **30–50 цаг**. Нэгж бүрийн artifact эцсийн review-д хуримтлагдана. Унших, feedback, хэмжилт, богино хожмын давтлага багтсан; том production систем барих цаг ороогүй.

## Гол бүтээл ба тэнцэх нөхцөл

Бүтээл: “номын веб үйлчилгээ” эсвэл ижил хэмжээний өөр хэрэгцээний architecture dossier ба нэг нарийн таамаглал шалгасан прототип. [AIWEB](../AIWEB/PLAN.md)-ийн шаардлага/эрх/дизайн artifact-ийг дахин ашиглаж болно; ижил ажлыг хоёр дахин бичүүлэхгүй.

- User flow бүр component, өгөгдөл, эрх, acceptance criterion-тай холбогдоно.
- Workload-ийн нэгж, хэмжээ, peak/average, growth assumption тодорхой байна; зохиомол тоог бодит хэрэглэгчийн хэмжилт гэж бичихгүй.
- Аль өгөгдлийн invariant, consistency, durability шаардлагыг ямар component хамгаалахыг тайлбарлана.
- Failure matrix бүрт илрүүлэх дохио, хэрэглэгчид харагдах нөлөө, сэргээх алхам байна.
- Хоёр хувилбарыг ижил шаардлагаар харьцуулсан, нэмсэн complexity-ийн үндэслэл ба татгалзах нөхцөлтэй байна.
- Нэг таамаглалыг бодитоор туршиж, үр дүн ба үлдсэн эрсдэлийг тайлагнана; diagram-only төслийг runtime verified гэж нэрлэхгүй.
- Шинэ workload/data-retention нөхцөлд ADR-аа өөрчилж хамгаална; 1–2 долоо хоногийн дараах жижиг scenario-д шийдвэрийн гол үндэслэлийг тэмдэглэлгүй сэргээнэ. Богино цаг ARCH-10-д багтсан.

Executable прототипийн өөрийн source coverage ≥80%-ийг хүрээтэй нь тайлагнана. Өндөр coverage нь architecture-ийн capacity, security, SLO эсвэл restore-г дангаар батлахгүй.

## Чухал заагууд

- Availability, durability, consistency, backup нь өөр өөр гэрээ; нэгийг нөгөөгийн баталгаа болгохгүй.
- Cache ба replica нь stale data, invalidation, migration-ийн шинэ асуудал нэмдэг.
- Average latency ганцаараа удаан хэрэглэгчийн туршлагыг харуулахгүй; percentile ба measurement window-оо сонгоно.
- Үүлэн үйлчилгээний нэр зурагт оруулсан нь deploy/permission/cost шалгасан гэсэн үг биш. Одоогийн үнэ хэрэгтэй үед албан ёсны эхээр дахин шалгана.
- Аюулгүй, хүртээмжтэй, найдвартай гэдгийг тус бүр хэмжиж болох criterion-тай хэрэглэнэ; бүрэн эрсдэлгүй гэж амлахгүй.

## Дараагийн гүнзгийрэл

Multi-region, disaster recovery, data-intensive workloads, platform engineering, capacity planning-ийг бодит хэрэгцээгээр сонгоно. [DIST](../DIST/PLAN.md) protocol/failure mechanics, [PAR](../PAR/PLAN.md) CPU bottleneck, [FORM](../FORM/PLAN.md) state invariant-ийг гүнзгийрүүлэх холбоос болно.

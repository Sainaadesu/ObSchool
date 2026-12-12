# DIST — Тархмал систем

[Нэгдсэн зам](../../README.md) · [Эхүүд](SOURCES.md) · [Үнэлгээ](../../ASSESSMENT.md)

Төлөвлөгөө · 2026-11-11. **10 нэгж, 40–60 цаг.** Цаг нь зохиогчийн баримжаа. Сургалтын жишээ, lab, суралцагчийн нотолгоо одоогоор бүтээгдээгүй.

## Ямар асуудлыг судлах вэ?

Ном зээлэх хүсэлт серверт хүрсэн ч хариу нь тасрав. Хэрэглэгч дахин дарлаа. Хоёр сервер энэ хүсэлтийг тус тусдаа шинэ ажил гэж үзвэл нэг номыг хоёр удаа зээлдүүлж болно. Хүсэлт, хадгалсан төлөв, хариу, алдагдсан мэдээг дөрвөн тусдаа зүйлээр зурж эхэлнэ. Тэр зураг дээрээс retry, replication, consistency гэсэн ойлголтыг байгуулна.

Зорилго: олон процессын харилцан үйлдэл, хэсэгчилсэн тасалдал, өгөгдлийн нийцлийг жижиг history ба туршилтаар шинжилдэг болох. Нэг машин дээрх lab нь олон дата төвийн production системийн бүрэн баталгаа болохгүй.

## Эхлэх чадвар

- [C02](../../../lessons/C02/C02-03.md): deterministic тест, log, exception; өөрийн function-ийн contract бичих.
- [C04](../../../lessons/C04/C04-02.md): process, HTTP, port, timeout, JSON; “холболт тасрав” ба “серверийн ажил цуцлагдав” гэдгийг ялгах.
- [C05](../../../lessons/C05/C05-02.md): transaction, uniqueness, concurrency. Хоёр хүсэлтийн interleaving-ийг хүснэгтээр тайлбарлаж чадна.
- [A01](../../../lessons/A01/A01-01.md)-ийн concurrency ойлголтыг хийсэн бол давтан бүтэн заахгүй; бодит жижиг trace-ээр шалгаж товчилно. A01 бүхэлдээ заавал prerequisite биш.
- Quorum-ийн өмнө олонлог ба огтлолцол, цагийн дарааллын өмнө directed graph-ийн зорилтот нөхөлт хийнэ.

## Заах арга ба тасалдлын гэрээ

Эхлээд цаасан гурван node, мессежийн карт, үйл явдлын хүснэгт хэрэглэнэ. Дараа нь ижил үйл явдлыг deterministic scheduler-тэй simulation-д, эцэст нь тусдаа process-той локал lab-д туршина. Түвшин бүрийн нотолгоог тусад нь тэмдэглэнэ.

Lab бүр сүлжээний delay/drop/duplicate/reorder, node crash/restart, дискний хадгалалт, цагийн тухай таамаглалаа бичнэ. Суурийн lab нь crash fault-тай, Byzantine зан үйлгүй. “Ямар үед буруу зүйл болохгүй вэ?” ба “ямар үед эцэстээ ахиц гаргах вэ?” гэсэн хоёр асуултаар safety/liveness-ийг байгуулна.

## Нэгжүүд

| ID | Гол ойлголт | Заах үйлдэл | Өөрийн ажил ба нотолгоо | Цаг |
| --- | --- | --- | --- | --- |
| DIST-01 | Нэг хүсэлт, олон процесс, failure model | Амжилттай commit боловч алдагдсан хариуг node timeline-аар зурна | Системийн зааг, crash/network/storage таамаглал, 3 failure history | 4–6 |
| DIST-02 | RPC, timeout, retry | Timeout-ийн өмнөх/дараах хоёр боломжит серверийн төлөвийг харьцуулна | Retry-ийн аюулгүй/аюултай кейс, deadline ба cancellation-ийн гэрээ | 4–6 |
| DIST-03 | Idempotency ба давхардал | Ижил request ID хоёр удаа ирэхэд хадгалалт ба хариу ямар дарааллаар өөрчлөгдөхийг үзүүлнэ | Atomic deduplication, өөр payload-тай ижил ID-ийн зөрчил, crash-window тест | 4–6 |
| DIST-04 | Үйл явдлын дараалал, logical clock | Гурван node-ийн send/receive карт дээр happened-before холбоос зурна | Physical clock-оор дүгнэж болохгүй кейс, logical timestamp-ийн тайлбар | 4–6 |
| DIST-05 | Replication, consistency | Хоёр хуулбарт read/write interleaving өгч, хэрэглэгч ямар үр дүн харж болохыг асууна | Linearizability ба eventual convergence-ийн өөр өөр гэрээтэй history | 4–6 |
| DIST-06 | Leader, quorum, consensus | Гурван node-ийн олонх ба log commit-ийг карт ашиглан явуулна | Raft-ийн election/log safety-ийн жижиг trace; production Raft implementation гэж нэрлэхгүй | 4–6 |
| DIST-07 | Partition ба сэргэлт | Хоёр тал харилцахгүй үед аль хүсэлт хүлээх, аль нь зөрчилтэй байж болохыг тогтооно | Consistency/availability сонголтыг яг failure model, operation-тай тайлбарлах | 4–6 |
| DIST-08 | Sharding, transaction, async job | Нэг номын өгөгдөл өөр shard/job руу дамжихад atomic boundary-г тэмдэглэнэ | Cross-boundary failure, outbox/consumer dedup санааг нэг жижиг кейст хэрэглэх | 4–6 |
| DIST-09 | Fault injection ба ажиглалт | Scheduler-ээр duplicate/drop/crash-ийн ижил seed-ийг давтаж, history хадгална | Invariant шалгах тест, хүлээгдсэн/ажигласан төлөв, сэргэлтийн log | 4–6 |
| DIST-10 | Нэгдсэн lab ба хамгаалалт | Өмнөх queue/replica ажлуудыг нэгтгэн шинэ failure schedule өгнө | Код, assumption, failure matrix, өөрчилсөн кейс, дараах сэргээн тайлбар | 4–6 |

Нийт **10 × 4–6 = 40–60 цаг**. Эцсийн бүтээл нэгжүүдээр аажмаар өснө. Унших, trace, тест, засвар, богино хожмын давтлага энэ төсөвт орсон; cloud cluster суулгах нэмэлт үүрэг байхгүй.

## Бүтээл ба зайлшгүй шалгуур

Бүтээл: локал гурван process эсвэл тодорхой хязгаартай simulation дэх номын хүсэлтийн жижиг үйлчилгээ. Replicated protocol-ийн бэлэн library ашиглавал өөрийн бичсэн request semantics ба protocol-ийн авч буй баталгааг тусад нь заана.

- “Нэг хүсэлтийг нэг удаа бүртгэх” invariant-ийн хадгалалтын заагийг тодорхойлсон байна.
- Reply алдагдах, request давхцах, node restart, хэсэгчилсэн partition-ийн үр дүнг тайлбарлана.
- Commit-ээс өмнөх/дараах crash-ийн regression тесттэй байна.
- Log history-оос ажигласан consistency-г дүгнэхдээ туршаагүй бүх боломжийг баталсан мэт бичихгүй.
- Шинэ failure schedule-д ямар хүсэлт зогсож, ямар баталгаа хадгалагдахыг урьдчилан хэлээд туршина.
- 1–2 долоо хоногийн дараа timeout ба duplicate-ийн шинэ кейсийг тэмдэглэлгүй шинжилнэ. DIST-10-д энэ богино ажлын цаг багтсан; retained нь бодит дараах нотолгоогоор тогтоно.

Өөрийн executable source coverage ≥80%-ийг хүрээтэй нь тайлагнана. Data integrity, commit boundary, retry-ийн шаардлагатай тестийг хувь орлохгүй.

## Эндүүрэл ба шалгалтын хил

- Timeout нь node үхсэн эсвэл write хийгдээгүйг дангаар батлахгүй.
- “Exactly once” гэдэг үгийг scope-гүй хэрэглэхгүй: delivery, processing, durable effect гурвын аль нь вэ гэдгийг бичүүлнэ.
- CAP-ийг “гурваас дурын хоёрыг байнга сонго” гэж заахгүй; partition үеийн model, consistency ба availability-ийн тодорхойлолтыг тохирно.
- Consensus нь бүх үйлдлийг хурдан болгодог хэрэгсэл биш; latency, quorum, failure assumption-ийн өртгийг тайлбарлуулна.
- Локал тест/seeded simulation нь real-network timing, disk durability, provider outage-ийг бүрэн батлахгүй.

## Дараагийн сонголт

Бүрэн Raft lab, distributed transaction, CRDT, Byzantine protocol, multi-region ажиллагааг тус бүр нэмэлт цагтай сонгоно. [ARCH](../ARCH/PLAN.md) шаардлага/өртгийн шийдвэрт, [FORM](../FORM/PLAN.md) bounded protocol model-д, [PAR](../PAR/PLAN.md) нэг машин доторх тооцоонд холбогдоно.

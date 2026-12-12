# ARCH-06 · Replication, partitioning, scaling

[Курсийн эхлэл](../README.md) · [Суултууд](../SESSIONS.md) · [Шалгуур](../CHECKPOINT.md) · [Төлөвлөгөө](../PLAN.md)

Материал: 2026-11-12. Энэ нь багшийн бэлтгэсэн хичээл; суралцагчийн хийсэн ажил, эзэмшлийн нотолгоо биш. Төлөвлөсөн 3–5 цаг нь уншлага, өөрийн туршилт, засвар, давтлагын баримжаа; агуулгын дээд хязгаар биш.

## Зорилго ба хэрэгтэй суурь

Энэ нэгжийн дараа **scale сонголтыг bottleneck ба consistency/failure trade-off-оор хамгаална**. Сууриа шалгах жижиг ажил: нэг API instance нэмэхэд shared DB хэвээр байгааг зур. Гацвал яг энэ үйлдлийг жижиг өгөгдлөөр давтаж нөхөөд үндсэн жишээндээ ор.

## Бодит жишээнээс ойлголт байгуулах

API CPU bottleneck байвал stateless instance нэмэх тус болж болно. Гэвч DB lock эсвэл slow query bottleneck бол app instance нэмэх нь DB pressure өсгөнө. Scale шийдвэрийн эх нь хэмжсэн bottleneck; component нэр нэмэх нь performance evidence биш.

Replication нь ижил өгөгдлийн хуулбар,partitioning нь өгөгдлийг хэсэглэн өөр байрлалд хадгалах арга. Read replica хуучин утга буцааж болох тул read-after-write contract-ийг тусад нь шийднэ. Shard key нь load ба data locality-д нөлөөлж,hot key бүх ачааллыг нэг хэсэгт төвлөрүүлж болно.

Instance нэмэхэд session state,cache,job,deploy,observability,failure coordination-ийн шинэ boundary гарна. Horizontal scale correctness-д нөлөөлдөггүй гэсэн таамаг буруу. Нэг distributed lock нэмээд бүх race шийдэгдэнэ гэж амлахгүй; lock lease/fencing/storage contract хэрэгтэй.

## Багшийн алхамчилсан жишээ

Багш scenarioA appCPU90%,DB20%,stateless request гэж assumed хэмжүүр авна:app2instance турших hypothesis. ScenarioB DB lock wait өндөр,appCPU20%:app2 болгох нь root cause засахгүй;transaction footprint/query/constraint шинжлэх. Replica сонгосон бол шинэ reservation-ийг primary-ээс унших route эсвэл stale warning contract хэрэгтэй байж болно.

## Хязгаар ба түгээмэл алдаа

Эдгээр хувь бодит machine measurement биш. Multi-region/cluster operation туршаагүй. Replica байгаа нь backup/restore-ийг орлохгүй.

## Чиглүүлэгтэй дадлага

Нэг bottleneck сонгож baseline metric,scale option,new failure point,expected benefit,rollback criterion бич.

**Hint 1:** Resource utilization ба user latency хооронд causality-г туршилтаар шалга.

**Hint 2:** Node нэмэхэд shared state хаана үлдэж байгааг тэмдэглэ.

Эхлээд өөрийн оролдлогыг хадгалж, дараа нь hint-ийг нэг нэгээр нээ. Багш эхний зөрсөн алхмыг зааж, зөв явсан хэсгийг хэвээр үлдээнэ. Тест эвдэрвэл таамаглал, бодит оролт, ажигласан гаралтыг хамт авч үз.

## Бие даасан өөрчилсөн ажил

Нэг hot book нийт request-ийн80% эзлэх шинэ workload-д sharding strategy-гаа дахин үнэл. Consistency,cache,load spread-ийн хязгаарыг харьцуул.

Хариу/гүйцэтгэсэн кодыг энэ хуудас урьдчилан өгөхгүй. Хадгалах санал: `practice/extended-curriculum/ARCH/ARCH-06/`. Өгөгдөл, дүрэм, өөрийн үр дүн, тайлбар, ашигласан тусламж, шалгаагүй хүрээг тусдаа тэмдэглэ.

## Шалгах ба хожим сэргээх

Өөрийн ажлыг дараах бодит нотолгоогоор шалга: **bottleneck evidence/assumption,replication/partition ялгаа,hot key,consistency/failure cost,measurement/rollback plan**. [Нэгдсэн рубрик](../../../ASSESSMENT.md)-ийн дөрвөн хэмжээсийг хэрэглэнэ: ≥7/8; арга хэрэглэх ба өөрчилсөн нөхцөлд шилжүүлэх тус бүр 2; зайлшгүй нөхцөлийг оноогоор нөхөхгүй.

Дараагийн суултад тэмдэглэлгүйгээр «app instance нэмэх нь DB bottleneck-ийг яагаад дордуулж болох вэ?» гэж тайлбарла. 1–2 долоо хоногийн дараа багш өгөгдөл эсвэл нөхцөлийг дахин өөрчилж шалгана. Одоо эдгээрийг хийсэн гэж бүртгэхгүй.

## Багшийн лабораторийн файлууд

[Эх код, ажиллуулах команд, хүлээх/бодит гаралт ба хязгаар](../examples/README.md)-ыг энэ нэгжийн дараа ашигла. Энэ нь багшийн тусдаа жишээ; дээрх бие даасан өөрчилсөн ажлын бэлэн шийдэл биш. Хавтасны README тухайн код яг аль ойлголтыг хэрэгжүүлсэн, аль нь гар trace эсвэл native шалгалт хүлээж байгааг ялгана.

## Эх, хувилбар, шалгасан хүрээ

- [Google SRE Service Level Objectives](https://sre.google/sre-book/service-level-objectives/) — Indicators; Objectives; Collecting Indicators. 2026-11-12-нд нээж шалгасан хүрээ: хэрэглэгчийн үр дүнтэй SLI/SLO холбоход хэрэглэсэн; манай uptime батлаагүй.
- [Google SRE Monitoring Distributed Systems](https://sre.google/sre-book/monitoring-distributed-systems/) — The Four Golden Signals; Worrying About Your Tail. 2026-11-12-нд нээж шалгасан хүрээ: latency/traffic/errors/saturation ба tail; monitoring platform суулгаагүй.
- [PostgreSQL18 Transaction Isolation](https://www.postgresql.org/docs/18/transaction-iso.html) — 13.2.1 Read Committed;13.2.3 Serializable. 2026-11-12-нд нээж шалгасан хүрээ: transaction concurrency ба retry нөхцөл; actual isolation evidence тусдаа.

Эхийн санааг дээрх зохиомол кейс, өөрийн тооцоо/trace-ээр тайлбарласан; эхийн бүтэн хичээл, бодлогын шийдлийг хуулбарлаагүй. 2026-11-13-нд synthetic scoped-cache prototype-ийн request бүрийн эрх шалгалт, cross-user deny, revoked/deleted source deny, TTL expiry ба input хадгалах тестийг бодитоор ажиллуулав. Capacity formula-ийн арифметик шалгасан; real HTTP/DB load, latency SLO, cloud, replica, backup/restore, keyboard/WCAG conformance, production permission audit хийгдээгүй.

Дараагийн алхам: энэ нэгжийн гаралтаа хадгалаад [ARCH-07](ARCH-07.md).

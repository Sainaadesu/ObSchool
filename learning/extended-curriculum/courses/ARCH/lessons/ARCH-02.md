# ARCH-02 · Ачаалал, latency, capacity

[Курсийн эхлэл](../README.md) · [Суултууд](../SESSIONS.md) · [Шалгуур](../CHECKPOINT.md) · [Төлөвлөгөө](../PLAN.md)

Материал: 2026-11-12. Энэ нь багшийн бэлтгэсэн хичээл; суралцагчийн хийсэн ажил, эзэмшлийн нотолгоо биш. Төлөвлөсөн 3–5 цаг нь уншлага, өөрийн туршилт, засвар, давтлагын баримжаа; агуулгын дээд хязгаар биш.

## Зорилго ба хэрэгтэй суурь

Энэ нэгжийн дараа **request rate, concurrency, latency ба storage-ийн нэгжтэй workload тооцоо хийнэ**. Сууриа шалгах жижиг ажил: секундэд10 request,дундаж.2 секунд үед хэдэн in-flight байж болохыг бод. Гацвал яг энэ үйлдлийг жижиг өгөгдлөөр давтаж нөхөөд үндсэн жишээндээ ор.

## Бодит жишээнээс ойлголт байгуулах

Ачаалал гэдэг нь “олон хэрэглэгч” гэсэн бүдэг тоо биш. Нэг user өдөрт хэдэн operation, peak үед хэдэн request/секунд, response хэдэн byte, DB-д хэдэн шинэ row нэмэгдэхийг заана. Request rate ба concurrent in-flight ажил хоёр өөр нэгжтэй.

Тогтвортой системийн ижил boundary-д average in-flight≈arrival rate×average time гэсэн холбоог хэрэглэж болно. Rate λ=request/s, time W=seconds/request бол L=request гэсэн нэгж гарна. Энэ нь p95 latency эсвэл overloaded nonstationary queue-д шууд хэрэглэх formula биш.

Storage тооцоонд row payload-оос гадна index,metadata,backup,replica,retention орно. Average latency сайн ч tail удаан байвал зарим user их хүлээнэ. Capacity planning нь хэмжилт хийх hypothesis; CPU core тоог rate-д шууд хувиргах ид шидийн constant байхгүй.

## Багшийн алхамчилсан жишээ

Багш workloadA20 request/s,average.1s→L≈2. WorkloadB200/s,.1s→20. Гэвч DB queue нэмэгдэж average1s бол B-ийн L≈200 болж resource pressure өснө. Өдөрт10000 row,нэг row1KiB→ойролцоо9.77MiB payload/day;30 хоног≈293MiB. Index/backup/replica энэ тоонд ороогүй, estimate-ийг incomplete payload гэж нэрлэнэ.

## Хязгаар ба түгээмэл алдаа

Little-style average relation-ийн stable-boundary assumption зөрвөл дүгнэлт алдана. KiB ба KB-ийг холихгүй. Peak factor зохиосон бол measured peak биш.

## Чиглүүлэгтэй дадлага

Read-heavy ба write-heavy2workload гаргаж rate/payload/average latency/storage/retention-ийг нэгжтэй тооц.

**Hint 1:** ms-ийг секунд болгоод үржүүл.

**Hint 2:** Нэгж зөрсөн formula-г тоо зөв мэт байсан ч зас.

Эхлээд өөрийн оролдлогыг хадгалж, дараа нь hint-ийг нэг нэгээр нээ. Багш эхний зөрсөн алхмыг зааж, зөв явсан хэсгийг хэвээр үлдээнэ. Тест эвдэрвэл таамаглал, бодит оролт, ажигласан гаралтыг хамт авч үз.

## Бие даасан өөрчилсөн ажил

Payload10 дахин,retention1 жил,peak write burst гэсэн шинэ нөхцөлд estimate ба measurement plan шинэчил; тодорхойгүй overhead-ийг parameter болго.

Хариу/гүйцэтгэсэн кодыг энэ хуудас урьдчилан өгөхгүй. Хадгалах санал: `practice/extended-curriculum/ARCH/ARCH-02/`. Өгөгдөл, дүрэм, өөрийн үр дүн, тайлбар, ашигласан тусламж, шалгаагүй хүрээг тусдаа тэмдэглэ.

## Шалгах ба хожим сэргээх

Өөрийн ажлыг дараах бодит нотолгоогоор шалга: **2workload,units,average vs percentile,storage overhead,stable-boundary assumptions ба measurement plan ил**. [Нэгдсэн рубрик](../../../ASSESSMENT.md)-ийн дөрвөн хэмжээсийг хэрэглэнэ: ≥7/8; арга хэрэглэх ба өөрчилсөн нөхцөлд шилжүүлэх тус бүр 2; зайлшгүй нөхцөлийг оноогоор нөхөхгүй.

Дараагийн суултад тэмдэглэлгүйгээр «request/секунд ба concurrent request яагаад өөр тоо вэ?» гэж тайлбарла. 1–2 долоо хоногийн дараа багш өгөгдөл эсвэл нөхцөлийг дахин өөрчилж шалгана. Одоо эдгээрийг хийсэн гэж бүртгэхгүй.

## Багшийн лабораторийн файлууд

[Эх код, ажиллуулах команд, хүлээх/бодит гаралт ба хязгаар](../examples/README.md)-ыг энэ нэгжийн дараа ашигла. Энэ нь багшийн тусдаа жишээ; дээрх бие даасан өөрчилсөн ажлын бэлэн шийдэл биш. Хавтасны README тухайн код яг аль ойлголтыг хэрэгжүүлсэн, аль нь гар trace эсвэл native шалгалт хүлээж байгааг ялгана.

## Эх, хувилбар, шалгасан хүрээ

- [Google SRE Service Level Objectives](https://sre.google/sre-book/service-level-objectives/) — Indicators; Objectives; Collecting Indicators. 2026-11-12-нд нээж шалгасан хүрээ: хэрэглэгчийн үр дүнтэй SLI/SLO холбоход хэрэглэсэн; манай uptime батлаагүй.
- [Google SRE Monitoring Distributed Systems](https://sre.google/sre-book/monitoring-distributed-systems/) — The Four Golden Signals; Worrying About Your Tail. 2026-11-12-нд нээж шалгасан хүрээ: latency/traffic/errors/saturation ба tail; monitoring platform суулгаагүй.

Эхийн санааг дээрх зохиомол кейс, өөрийн тооцоо/trace-ээр тайлбарласан; эхийн бүтэн хичээл, бодлогын шийдлийг хуулбарлаагүй. 2026-11-13-нд synthetic scoped-cache prototype-ийн request бүрийн эрх шалгалт, cross-user deny, revoked/deleted source deny, TTL expiry ба input хадгалах тестийг бодитоор ажиллуулав. Capacity formula-ийн арифметик шалгасан; real HTTP/DB load, latency SLO, cloud, replica, backup/restore, keyboard/WCAG conformance, production permission audit хийгдээгүй.

Дараагийн алхам: энэ нэгжийн гаралтаа хадгалаад [ARCH-03](ARCH-03.md).

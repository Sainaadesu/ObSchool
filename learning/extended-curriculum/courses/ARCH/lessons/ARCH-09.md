# ARCH-09 · Prototype ба хэмжилт

[Курсийн эхлэл](../README.md) · [Суултууд](../SESSIONS.md) · [Шалгуур](../CHECKPOINT.md) · [Төлөвлөгөө](../PLAN.md)

Материал: 2026-11-12. Энэ нь багшийн бэлтгэсэн хичээл; суралцагчийн хийсэн ажил, эзэмшлийн нотолгоо биш. Төлөвлөсөн 3–5 цаг нь уншлага, өөрийн туршилт, засвар, давтлагын баримжаа; агуулгын дээд хязгаар биш.

## Зорилго ба хэрэгтэй суурь

Энэ нэгжийн дараа **хамгийн эрсдэлтэй hypothesis-д жижиг executable prototype ба хэмжилт төлөвлөнө**. Сууриа шалгах жижиг ажил: “cache хурдлуулна” өгүүлбэрийг falsifiable hypothesis болго. Гацвал яг энэ үйлдлийг жижиг өгөгдлөөр давтаж нөхөөд үндсэн жишээндээ ор.

## Бодит жишээнээс ойлголт байгуулах

Architecture prototype нь бүх app-ийг дахин бүтээх биш тодорхой эргэлзээг турших жижиг загвар. “DB query давамгайлж байгаа учраас scoped cache нь ижил workload-д p95-ийг бууруулж,permission/stale contract хадгална” гэсэн hypothesis testable. Speedup гарсан ч correctness эвдэрвэл сонголт татгалзана.

Prototype-ийн boundary-г ил бич:synthetic function,local HTTP,real DB эсвэл simulation аль нь вэ? Input/seed/workload/error policy,version,commands,raw results,expected/observed fields хадгал. Happy path-аас гадна fault injection хэрэгтэй. Дараа нь үр дүнгээр ADR-аа хадгалах/өөрчлөх шийдвэр гаргана.

Бодит шалтгааныг isolate хийхийн тулд нэг variable өөрчилж,baseline/control үлдээнэ. Warm-up,repeat,tail percentile,sample size-ийг тайлагна. Tiny synthetic fixture-ээс production capacity/SLA зарлахгүй;зөвхөн тэр boundary-ийн evidence гарна.

## Багшийн алхамчилсан жишээ

Багш fake slow lookup10ms ба cachehit0ms model авна. Cache key зөвхөн noteID үед B нь A-ийн note авч test fail. Key identity-aware болгож permission source шалгасны дараа correctness green;дараа latency measure. “Ногоон cache benchmark” permission case-гүй бол architecture-ийн зайлшгүй gate дутуу. Async job duplicate model ч нэг ийм hypothesis байж болно.

## Хязгаар ба түгээмэл алдаа

Энд10ms нь synthetic delay,real DB query хэмжилт биш. Internal timer-only нь end-to-end биш. Prototype явсангүй бол “measured” гэж бичихгүй.

## Чиглүүлэгтэй дадлага

Нэг bottleneck/failure hypothesis сонго. REDnegative test,minimum prototype,baseline,repeat/raw report,decision criterion төлөвлө.

**Hint 1:** Outcome ямар үед hypothesis-г няцаахыг урьдчилан бич.

**Hint 2:** Fault test-ийг performance ratio-оос өмнө шалга.

Эхлээд өөрийн оролдлогыг хадгалж, дараа нь hint-ийг нэг нэгээр нээ. Багш эхний зөрсөн алхмыг зааж, зөв явсан хэсгийг хэвээр үлдээнэ. Тест эвдэрвэл таамаглал, бодит оролт, ажигласан гаралтыг хамт авч үз.

## Бие даасан өөрчилсөн ажил

Өөр workload эсвэл revoke/update failure оруулж өмнөх prototype decision хэвээр эсэхийг actual test/measurement-тай шинэчил.

Хариу/гүйцэтгэсэн кодыг энэ хуудас урьдчилан өгөхгүй. Хадгалах санал: `practice/extended-curriculum/ARCH/ARCH-09/`. Өгөгдөл, дүрэм, өөрийн үр дүн, тайлбар, ашигласан тусламж, шалгаагүй хүрээг тусдаа тэмдэглэ.

## Шалгах ба хожим сэргээх

Өөрийн ажлыг дараах бодит нотолгоогоор шалга: **falsifiable hypothesis,executable boundary,negative/control cases,actual commands/raw data эсвэл pending,predict/observe distinction**. [Нэгдсэн рубрик](../../../ASSESSMENT.md)-ийн дөрвөн хэмжээсийг хэрэглэнэ: ≥7/8; арга хэрэглэх ба өөрчилсөн нөхцөлд шилжүүлэх тус бүр 2; зайлшгүй нөхцөлийг оноогоор нөхөхгүй.

Дараагийн суултад тэмдэглэлгүйгээр «prototype-ийн хурд яагаад production capacity claim биш вэ?» гэж тайлбарла. 1–2 долоо хоногийн дараа багш өгөгдөл эсвэл нөхцөлийг дахин өөрчилж шалгана. Одоо эдгээрийг хийсэн гэж бүртгэхгүй.

## Багшийн лабораторийн файлууд

[Эх код, ажиллуулах команд, хүлээх/бодит гаралт ба хязгаар](../examples/README.md)-ыг энэ нэгжийн дараа ашигла. Энэ нь багшийн тусдаа жишээ; дээрх бие даасан өөрчилсөн ажлын бэлэн шийдэл биш. Хавтасны README тухайн код яг аль ойлголтыг хэрэгжүүлсэн, аль нь гар trace эсвэл native шалгалт хүлээж байгааг ялгана.

## Эх, хувилбар, шалгасан хүрээ

- [Google SRE Service Level Objectives](https://sre.google/sre-book/service-level-objectives/) — Indicators; Objectives; Collecting Indicators. 2026-11-12-нд нээж шалгасан хүрээ: хэрэглэгчийн үр дүнтэй SLI/SLO холбоход хэрэглэсэн; манай uptime батлаагүй.
- [Google SRE Monitoring Distributed Systems](https://sre.google/sre-book/monitoring-distributed-systems/) — The Four Golden Signals; Worrying About Your Tail. 2026-11-12-нд нээж шалгасан хүрээ: latency/traffic/errors/saturation ба tail; monitoring platform суулгаагүй.
- [OWASP Authorization Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Authorization_Cheat_Sheet.html) — Deny by Default;Validate Permissions on Every Request;Test Cases. 2026-11-12-нд нээж шалгасан хүрээ: request-level permission ба negative tests; certification биш.

Эхийн санааг дээрх зохиомол кейс, өөрийн тооцоо/trace-ээр тайлбарласан; эхийн бүтэн хичээл, бодлогын шийдлийг хуулбарлаагүй. 2026-11-13-нд synthetic scoped-cache prototype-ийн request бүрийн эрх шалгалт, cross-user deny, revoked/deleted source deny, TTL expiry ба input хадгалах тестийг бодитоор ажиллуулав. Capacity formula-ийн арифметик шалгасан; real HTTP/DB load, latency SLO, cloud, replica, backup/restore, keyboard/WCAG conformance, production permission audit хийгдээгүй.

Дараагийн алхам: энэ нэгжийн гаралтаа хадгалаад [ARCH-10](ARCH-10.md).

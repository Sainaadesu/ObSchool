# ARCH-07 · Reliability, recovery, observability

[Курсийн эхлэл](../README.md) · [Суултууд](../SESSIONS.md) · [Шалгуур](../CHECKPOINT.md) · [Төлөвлөгөө](../PLAN.md)

Материал: 2026-11-12. Энэ нь багшийн бэлтгэсэн хичээл; суралцагчийн хийсэн ажил, эзэмшлийн нотолгоо биш. Төлөвлөсөн 3–5 цаг нь уншлага, өөрийн туршилт, засвар, давтлагын баримжаа; агуулгын дээд хязгаар биш.

## Зорилго ба хэрэгтэй суурь

Энэ нэгжийн дараа **SLI/SLO,alert,backup/restore ба failure matrix-ийг user result-тэй холбоно**. Сууриа шалгах жижиг ажил: HTTP200 боловч буруу user-ийн note ирсэн response амжилттай юу гэдгийг хэл. Гацвал яг энэ үйлдлийг жижиг өгөгдлөөр давтаж нөхөөд үндсэн жишээндээ ор.

## Бодит жишээнээс ойлголт байгуулах

Service health-ийг process alive гэдгээр дангаар хэмжвэл user-ийн буруу өгөгдөл,timeout,save loss нуугдана. SLI нь хэмжсэн үзүүлэлт, SLO нь тэр үзүүлэлтэд тавьсан зорилт. “Valid request-ийн99.5% нь зөв content-тай500ms дотор” гэхэд denominator,correctness check,time window хэрэгтэй.

Monitoring-ийн latency/traffic/errors/saturation дөрвөн өнцөг нь symptom ба resource pressure-ийг харахад тусална. Alert нь хүн ямар үйлдэл хийхийг дэмжих ёстой; metric бүрийг page болгож болохгүй. Logs-д requestID хэрэгтэй ч secret/private content бичихгүй.

Backup file бий болсон нь restore ажиллана гэсэн баталгаа биш. Restore rehearsal нь тусгаарласан target-д сэргээж row counts,constraints,version,app read/write ба permission-ийг шалгана. RPO нь зөвшөөрөх data-loss window,RTO нь сэргээх хугацааны зорилт. Replica нь санаандгүй delete-ийг мөн хуулж болох тул backup-ийн өөр үүргийг орлохгүй.

## Багшийн алхамчилсан жишээ

Багшийн 10000 valid request-ээс 50 нь timeout, тэдгээртэй давхцахгүй өөр 10 нь wrong-content гэвэл good=9940, SLI=99.4%. Нэг хүсэлт хоёр алдаанд давхар тоологдсон бол эхлээд нийлсэн bad request-ийн давхардлыг арилгана. Зөвхөн HTTP5xx тоолбол 60 bad-ийн заримыг алдана. Restore plan: synthetic DB backup→new isolated DB→row/constraint/version check→app smoke→permission negative→elapsed time. Бодит rehearsal хийгээгүй бол RTO achieved гэж бичихгүй.

## Хязгаар ба түгээмэл алдаа

SLO нь provider SLA эсвэл баталгаатай uptime биш. Monitoring бүх failure олно гэж амлахгүй. Backup evidence ба actual restore evidence тусдаа.

## Чиглүүлэгтэй дадлага

Нэг save flow-д SLI/SLO/alert,3failure scenario,RPO/RTO ба restore acceptance гарга.

**Hint 1:** Good event ба valid event-ийг эхлээд тодорхойл.

**Hint 2:** Restore-г production database дээр туршихгүй.

Эхлээд өөрийн оролдлогыг хадгалж, дараа нь hint-ийг нэг нэгээр нээ. Багш эхний зөрсөн алхмыг зааж, зөв явсан хэсгийг хэвээр үлдээнэ. Тест эвдэрвэл таамаглал, бодит оролт, ажигласан гаралтыг хамт авч үз.

## Бие даасан өөрчилсөн ажил

Backup corrupt эсвэл permission role restore-д дутсан шинэ failure кейс нэм. Detection,recovery,verification ба residual risk-ийг report-д оруул.

Хариу/гүйцэтгэсэн кодыг энэ хуудас урьдчилан өгөхгүй. Хадгалах санал: `practice/extended-curriculum/ARCH/ARCH-07/`. Өгөгдөл, дүрэм, өөрийн үр дүн, тайлбар, ашигласан тусламж, шалгаагүй хүрээг тусдаа тэмдэглэ.

## Шалгах ба хожим сэргээх

Өөрийн ажлыг дараах бодит нотолгоогоор шалга: **SLI numerator/denominator/window,SLO/alert,response correctness,RPO/RTO,isolated restore plan ба actual/pending ялгаа**. [Нэгдсэн рубрик](../../../ASSESSMENT.md)-ийн дөрвөн хэмжээсийг хэрэглэнэ: ≥7/8; арга хэрэглэх ба өөрчилсөн нөхцөлд шилжүүлэх тус бүр 2; зайлшгүй нөхцөлийг оноогоор нөхөхгүй.

Дараагийн суултад тэмдэглэлгүйгээр «backup файл байгаагаар restore ажилласныг яагаад батлахгүй вэ?» гэж тайлбарла. 1–2 долоо хоногийн дараа багш өгөгдөл эсвэл нөхцөлийг дахин өөрчилж шалгана. Одоо эдгээрийг хийсэн гэж бүртгэхгүй.

## Багшийн лабораторийн файлууд

[Эх код, ажиллуулах команд, хүлээх/бодит гаралт ба хязгаар](../examples/README.md)-ыг энэ нэгжийн дараа ашигла. Энэ нь багшийн тусдаа жишээ; дээрх бие даасан өөрчилсөн ажлын бэлэн шийдэл биш. Хавтасны README тухайн код яг аль ойлголтыг хэрэгжүүлсэн, аль нь гар trace эсвэл native шалгалт хүлээж байгааг ялгана.

## Эх, хувилбар, шалгасан хүрээ

- [Google SRE Service Level Objectives](https://sre.google/sre-book/service-level-objectives/) — Indicators; Objectives; Collecting Indicators. 2026-11-12-нд нээж шалгасан хүрээ: хэрэглэгчийн үр дүнтэй SLI/SLO холбоход хэрэглэсэн; манай uptime батлаагүй.
- [Google SRE Monitoring Distributed Systems](https://sre.google/sre-book/monitoring-distributed-systems/) — The Four Golden Signals; Worrying About Your Tail. 2026-11-12-нд нээж шалгасан хүрээ: latency/traffic/errors/saturation ба tail; monitoring platform суулгаагүй.
- [OWASP Authorization Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Authorization_Cheat_Sheet.html) — Deny by Default;Validate Permissions on Every Request;Test Cases. 2026-11-12-нд нээж шалгасан хүрээ: request-level permission ба negative tests; certification биш.

Эхийн санааг дээрх зохиомол кейс, өөрийн тооцоо/trace-ээр тайлбарласан; эхийн бүтэн хичээл, бодлогын шийдлийг хуулбарлаагүй. 2026-11-13-нд synthetic scoped-cache prototype-ийн request бүрийн эрх шалгалт, cross-user deny, revoked/deleted source deny, TTL expiry ба input хадгалах тестийг бодитоор ажиллуулав. Capacity formula-ийн арифметик шалгасан; real HTTP/DB load, latency SLO, cloud, replica, backup/restore, keyboard/WCAG conformance, production permission audit хийгдээгүй.

Дараагийн алхам: энэ нэгжийн гаралтаа хадгалаад [ARCH-08](ARCH-08.md).

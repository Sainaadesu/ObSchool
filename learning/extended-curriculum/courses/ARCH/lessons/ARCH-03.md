# ARCH-03 · Энгийн architecture ба interface

[Курсийн эхлэл](../README.md) · [Суултууд](../SESSIONS.md) · [Шалгуур](../CHECKPOINT.md) · [Төлөвлөгөө](../PLAN.md)

Материал: 2026-11-12. Энэ нь багшийн бэлтгэсэн хичээл; суралцагчийн хийсэн ажил, эзэмшлийн нотолгоо биш. Төлөвлөсөн 3–5 цаг нь уншлага, өөрийн туршилт, засвар, давтлагын баримжаа; агуулгын дээд хязгаар биш.

## Зорилго ба хэрэгтэй суурь

Энэ нэгжийн дараа **хамгийн энгийн component/data-flow/API гэрээ ба ADR боловсруулна**. Сууриа шалгах жижиг ажил: browser→API→DB урсгалын request/response ба permission boundary-г зур. Гацвал яг энэ үйлдлийг жижиг өгөгдлөөр давтаж нөхөөд үндсэн жишээндээ ор.

## Бодит жишээнээс ойлголт байгуулах

Нэг app process ба нэг DB-ээс эхлэхэд requirement хаана биелж байгааг харах амар. Browser хэрэглэгчийн intent дамжуулна, API authentication/authorization/validation хийнэ, DB durable state хадгална. Component бүрийн үүрэг ба interface тодорхой байвал дараа нь нэг хэсгийг өөрчлөх боломжтой.

API contract нь path/method-оос гадна input schema,caller identity,permission,success/error,response shape,duplicate behavior-ийг агуулна. UI товч нуусан нь server permission биш. Component boundary дотор implementation details өөрчлөгдөж болох ч caller-д амласан behavior хадгалагдана.

Architecture Decision Record буюу ADR нь асуудал,сонголтууд,шийдвэр,шалтгаан,сөрөг үр дагавар,дахин харах trigger-ийг богино баримтжуулдаг. Энэ нь бүх шийдвэр үүрд зөв гэсэн тамга биш. Эхний энгийн загварыг workload/evidence шаардсан үед л төвөгтэй болгоно.

## Багшийн алхамчилсан жишээ

Багш ADR001: search+private note-д нэг app/DB сонгов; alternative microservices нь independent deploy давуу ч network/transaction/operation өртөг нэмнэ. Одоогийн баг/ачаалалд тэр өртөг үндэслэлгүй. Revisit trigger:нотлогдсон workload bottleneck эсвэл ownership/deploy requirement. POST/note contract userID-г body-оос эрхийн эх болгохгүй,verified session-ээс caller авна.

## Хязгаар ба түгээмэл алдаа

Зурагт DB хоёр удаа зурсан нь replica байгаа гэсэн үг биш. Interface өөрчлөхөд compatibility/migration хэрэгтэй. ADR нь runtime evidence орлохгүй.

## Чиглүүлэгтэй дадлага

Context/component/data-flow3 зураг,нэг endpoint-ийн complete contract,нэг ADR бич.

**Hint 1:** Зураг бүр нэг өөр асуултад хариул.

**Hint 2:** Error/unauthorized response-ийг success-ээс гадна гэрээл.

Эхлээд өөрийн оролдлогыг хадгалж, дараа нь hint-ийг нэг нэгээр нээ. Багш эхний зөрсөн алхмыг зааж, зөв явсан хэсгийг хэвээр үлдээнэ. Тест эвдэрвэл таамаглал, бодит оролт, ажигласан гаралтыг хамт авч үз.

## Бие даасан өөрчилсөн ажил

Notification async болох шинэ шаардлага ирэхэд boundary ба ADR-аа өөрчил. Өмнөх API caller-д юуг хэвээр батлахыг тодорхойл.

Хариу/гүйцэтгэсэн кодыг энэ хуудас урьдчилан өгөхгүй. Хадгалах санал: `practice/extended-curriculum/ARCH/ARCH-03/`. Өгөгдөл, дүрэм, өөрийн үр дүн, тайлбар, ашигласан тусламж, шалгаагүй хүрээг тусдаа тэмдэглэ.

## Шалгах ба хожим сэргээх

Өөрийн ажлыг дараах бодит нотолгоогоор шалга: **component responsibilities,trust/data boundary,API success/error/permission,idempotency,ADR options/consequences/revisit trigger**. [Нэгдсэн рубрик](../../../ASSESSMENT.md)-ийн дөрвөн хэмжээсийг хэрэглэнэ: ≥7/8; арга хэрэглэх ба өөрчилсөн нөхцөлд шилжүүлэх тус бүр 2; зайлшгүй нөхцөлийг оноогоор нөхөхгүй.

Дараагийн суултад тэмдэглэлгүйгээр «ADR-д сөрөг үр дагавар яагаад бичих ёстой вэ?» гэж тайлбарла. 1–2 долоо хоногийн дараа багш өгөгдөл эсвэл нөхцөлийг дахин өөрчилж шалгана. Одоо эдгээрийг хийсэн гэж бүртгэхгүй.

## Багшийн лабораторийн файлууд

[Эх код, ажиллуулах команд, хүлээх/бодит гаралт ба хязгаар](../examples/README.md)-ыг энэ нэгжийн дараа ашигла. Энэ нь багшийн тусдаа жишээ; дээрх бие даасан өөрчилсөн ажлын бэлэн шийдэл биш. Хавтасны README тухайн код яг аль ойлголтыг хэрэгжүүлсэн, аль нь гар trace эсвэл native шалгалт хүлээж байгааг ялгана.

## Эх, хувилбар, шалгасан хүрээ

- [OWASP Authorization Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Authorization_Cheat_Sheet.html) — Deny by Default;Validate Permissions on Every Request;Test Cases. 2026-11-12-нд нээж шалгасан хүрээ: request-level permission ба negative tests; certification биш.

Эхийн санааг дээрх зохиомол кейс, өөрийн тооцоо/trace-ээр тайлбарласан; эхийн бүтэн хичээл, бодлогын шийдлийг хуулбарлаагүй. 2026-11-13-нд synthetic scoped-cache prototype-ийн request бүрийн эрх шалгалт, cross-user deny, revoked/deleted source deny, TTL expiry ба input хадгалах тестийг бодитоор ажиллуулав. Capacity formula-ийн арифметик шалгасан; real HTTP/DB load, latency SLO, cloud, replica, backup/restore, keyboard/WCAG conformance, production permission audit хийгдээгүй.

Дараагийн алхам: энэ нэгжийн гаралтаа хадгалаад [ARCH-04](ARCH-04.md).

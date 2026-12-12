# ARCH-01 · Хэрэгцээ, boundary, quality attributes

[Курсийн эхлэл](../README.md) · [Суултууд](../SESSIONS.md) · [Шалгуур](../CHECKPOINT.md) · [Төлөвлөгөө](../PLAN.md)

Материал: 2026-11-12. Энэ нь багшийн бэлтгэсэн хичээл; суралцагчийн хийсэн ажил, эзэмшлийн нотолгоо биш. Төлөвлөсөн 3–5 цаг нь уншлага, өөрийн туршилт, засвар, давтлагын баримжаа; агуулгын дээд хязгаар биш.

## Зорилго ба хэрэгтэй суурь

Энэ нэгжийн дараа **нэг хэрэглэгчийн урсгалаас scope, quality attribute ба acceptance гаргана**. Сууриа шалгах жижиг ажил: ном хайх→сонгох→захиалах нэг урсгалыг өөрийн үгээр хэл. Гацвал яг энэ үйлдлийг жижиг өгөгдлөөр давтаж нөхөөд үндсэн жишээндээ ор.

## Бодит жишээнээс ойлголт байгуулах

Хувийн локал номын санг хэдэн хүн ашиглах жижиг веб үйлчилгээ болгох зохиомол кейс авъя. “Сайн architecture” гэж зураг зурахаас өмнө хэн юу хийх, ямар өгөгдөл хэнд харагдах, алдахад юу алдахыг тогтооно. Functional requirement нь ном хайх/захиалах зэрэг ажил; quality attribute нь тэр ажил хэр хурдан, найдвартай, хүртээмжтэй, аюулгүй байх тухай.

System boundary нь бидний app хариуцах хэсэг ба гаднын үйлчилгээ/хүний үйлдлийн зааг. Browser, API, DB, notification provider-ийг ялгаж data flow зур. Assumption нь одоогоор хэмжээгүй боловч төлөвлөлтөд авч буй нөхцөл; evidence бол бодитоор ажигласан зүйл.

Acceptance нь шалгаж болох үр дүн. “Хурдан” гэхийн оронд ямар workload, ямар operation, latency percentile, time window гэдгийг заана. Энэ нь амлалт бус эхний зохиомол зорилт байж болно. Хүрээг тодорхойлоогүй байхад microservice/cache/queue сонгох нь асуудлаа тодруулах ажлыг алгасана.

## Багшийн алхамчилсан жишээ

Багш: бүртгэлтэй user өөрийн тэмдэглэлээ уншина; A нь B-ийн note-г ID тааж ч уншихгүй; keyboard-аар search→result→back ажиллана. Search latency p95<500ms,20 request/s гэсэн тоонуудыг assumption гэж тэмдэглэв. Эхний загвар нэг app+нэг DB; scale нотолгоогүй тул нэмэлт node шаардаагүй. Энэ нь одоогийн Obsidian vault-ийг public болгох үйлдэл биш.

## Хязгаар ба түгээмэл алдаа

Quality attributes хооронд trade-off гарна. Нэг зураг бүх requirement батлахгүй. Зохиомол workload-ийг actual traffic гэж нэрлэхгүй.

## Чиглүүлэгтэй дадлага

Нэг user story,3functional,3quality шаардлага,scope/out-of-scope жагсаалт гарга. Requirement бүрийн acceptance-ийг нэрлэ.

**Hint 1:** Хэрэглэгчийн ажлаас system component рүү яв.

**Hint 2:** Хэмжээгүй тоонд assumption гэсэн шошго тавь.

Эхлээд өөрийн оролдлогыг хадгалж, дараа нь hint-ийг нэг нэгээр нээ. Багш эхний зөрсөн алхмыг зааж, зөв явсан хэсгийг хэвээр үлдээнэ. Тест эвдэрвэл таамаглал, бодит оролт, ажигласан гаралтыг хамт авч үз.

## Бие даасан өөрчилсөн ажил

Offline хэрэглэгч эсвэл харааны туслах хэрэгсэл ашигладаг user нэм. Урсгал/quality/scope-ийн аль шаардлага өөрчлөгдөхийг шинэчил.

Хариу/гүйцэтгэсэн кодыг энэ хуудас урьдчилан өгөхгүй. Хадгалах санал: `practice/extended-curriculum/ARCH/ARCH-01/`. Өгөгдөл, дүрэм, өөрийн үр дүн, тайлбар, ашигласан тусламж, шалгаагүй хүрээг тусдаа тэмдэглэ.

## Шалгах ба хожим сэргээх

Өөрийн ажлыг дараах бодит нотолгоогоор шалга: **user/data boundary,functional/quality,assumptions,measurable acceptance ба out-of-scope ил**. [Нэгдсэн рубрик](../../../ASSESSMENT.md)-ийн дөрвөн хэмжээсийг хэрэглэнэ: ≥7/8; арга хэрэглэх ба өөрчилсөн нөхцөлд шилжүүлэх тус бүр 2; зайлшгүй нөхцөлийг оноогоор нөхөхгүй.

Дараагийн суултад тэмдэглэлгүйгээр «архитектурын зургаас өмнө user flow яагаад хэрэгтэй вэ?» гэж тайлбарла. 1–2 долоо хоногийн дараа багш өгөгдөл эсвэл нөхцөлийг дахин өөрчилж шалгана. Одоо эдгээрийг хийсэн гэж бүртгэхгүй.

## Багшийн лабораторийн файлууд

[Эх код, ажиллуулах команд, хүлээх/бодит гаралт ба хязгаар](../examples/README.md)-ыг энэ нэгжийн дараа ашигла. Энэ нь багшийн тусдаа жишээ; дээрх бие даасан өөрчилсөн ажлын бэлэн шийдэл биш. Хавтасны README тухайн код яг аль ойлголтыг хэрэгжүүлсэн, аль нь гар trace эсвэл native шалгалт хүлээж байгааг ялгана.

## Эх, хувилбар, шалгасан хүрээ

- [Google SRE Service Level Objectives](https://sre.google/sre-book/service-level-objectives/) — Indicators; Objectives; Collecting Indicators. 2026-11-12-нд нээж шалгасан хүрээ: хэрэглэгчийн үр дүнтэй SLI/SLO холбоход хэрэглэсэн; манай uptime батлаагүй.
- [OWASP Authorization Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Authorization_Cheat_Sheet.html) — Deny by Default;Validate Permissions on Every Request;Test Cases. 2026-11-12-нд нээж шалгасан хүрээ: request-level permission ба negative tests; certification биш.
- [W3C Labeling Controls](https://www.w3.org/WAI/tutorials/forms/labels/) — Associating labels explicitly;Labeling buttons. 2026-11-12-нд нээж шалгасан хүрээ: human-readable label ба control relation; бүх WCAG audit биш.

Эхийн санааг дээрх зохиомол кейс, өөрийн тооцоо/trace-ээр тайлбарласан; эхийн бүтэн хичээл, бодлогын шийдлийг хуулбарлаагүй. 2026-11-13-нд synthetic scoped-cache prototype-ийн request бүрийн эрх шалгалт, cross-user deny, revoked/deleted source deny, TTL expiry ба input хадгалах тестийг бодитоор ажиллуулав. Capacity formula-ийн арифметик шалгасан; real HTTP/DB load, latency SLO, cloud, replica, backup/restore, keyboard/WCAG conformance, production permission audit хийгдээгүй.

Дараагийн алхам: энэ нэгжийн гаралтаа хадгалаад [ARCH-02](ARCH-02.md).

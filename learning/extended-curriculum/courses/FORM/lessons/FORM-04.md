# FORM-04 · Model checking ба counterexample

[Курсийн эхлэл](../README.md) · [Суултууд](../SESSIONS.md) · [Шалгуур](../CHECKPOINT.md) · [Төлөвлөгөө](../PLAN.md)

Материал: 2026-11-12. Энэ нь багшийн бэлтгэсэн хичээл; суралцагчийн хийсэн ажил, эзэмшлийн нотолгоо биш. Төлөвлөсөн 4–6 цаг нь уншлага, өөрийн туршилт, засвар, давтлагын баримжаа; агуулгын дээд хязгаар биш.

## Зорилго ба хэрэгтэй суурь

Энэ нэгжийн дараа **TLC-ийн finite run, counterexample ба fixed result-ийн нотолгоог уншина**. Сууриа шалгах жижиг ажил: FORM-03-ийн wrong guard ямар state нээхийг хэл. Гацвал яг энэ үйлдлийг жижиг өгөгдлөөр давтаж нөхөөд үндсэн жишээндээ ор.

## Бодит жишээнээс ойлголт байгуулах

Model checker initial-ээс next relation-оор хүрэх state-уудыг хайж property шалгана. Invariant эвдэрвэл түүнд хүрсэн trace өгдөг. Syntax алдаа, interrupted search, completed safety pass гурвыг өөр үр дүн гэж уншина.

[Broken model](../examples/ReservationBroken.tla), [fixed model](../examples/Reservation.tla), [config](../examples/Reservation.cfg) нь багшийн жишээ. Config-д Users={A,B},Init/Next,TypeOK/SingleOwner өгсөн. Source/config/version/bounds-гүй log нь ямар model шалгасныг тогтоохгүй.

Ажиллуулах жинхэнэ command: examples working directory-д `java -Xmx256m -XX:+UseParallelGC -cp "$env:TEMP/ai-course-tla2tools-1.7.4.jar" tlc2.TLC -workers 1 -metadir "$env:TEMP/ai-course-tlc-lesson" -config Reservation.cfg Reservation`. Broken-д төгсгөлийн module нэрийг ReservationBroken болгоно. JAR байхгүй бол [lab заавар](../examples/README.md)-аас official download/hash алхмыг хэрэглэ. Global install шаардлагагүй.

## Багшийн алхамчилсан жишээ

2026-11-13-ны бодит давтан run: official1.7.4 JAR SHA1 bee4a54f3ee3d4afc347c3240ec2d9e93b075104 таарсан. TLC2.19/Java21.0.11/1 worker. Broken:{}→{A}→{A,B}, SingleOwner violation,exit code 12,5generated/4distinct. Fixed:5generated/3distinct,queue0,no-error,exit0. Guard өөрчлөлтийн өмнө property эвдэрч, дараа энэ finite instance-д эвдрэхгүйг actual run харуулсан. Энэ нь бүх хэмжээний proof биш.

## Хязгаар ба түгээмэл алдаа

Safety invariants л шалгасан. Liveness/fairness, arbitrary users/resources, implementation mapping батлаагүй. Fingerprint collision estimate log-д үлдэнэ.

## Чиглүүлэгтэй дадлага

Counterexample-ийн сүүлийн action-ийг guard-тай холбо. Fixed3reachable state-ийг гараар тулга.

**Hint 1:** Exit code-оос гадна completed/queue/property мөрийг унш.

**Hint 2:** Source/config hash-ийг run-тэй хамт хадгал.

Эхлээд өөрийн оролдлогыг хадгалж, дараа нь hint-ийг нэг нэгээр нээ. Багш эхний зөрсөн алхмыг зааж, зөв явсан хэсгийг хэвээр үлдээнэ. Тест эвдэрвэл таамаглал, бодит оролт, ажигласан гаралтыг хамт авч үз.

## Бие даасан өөрчилсөн ажил

3 user config-д expected reachable set-ийг урьдчилан бичээд actual run хий. Хуучин2 user log-ийг шинэ bounds-ийн evidence болгож бүү хэрэглэ.

Хариу/гүйцэтгэсэн кодыг энэ хуудас урьдчилан өгөхгүй. Хадгалах санал: `practice/extended-curriculum/FORM/FORM-04/`. Өгөгдөл, дүрэм, өөрийн үр дүн, тайлбар, ашигласан тусламж, шалгаагүй хүрээг тусдаа тэмдэглэ.

## Шалгах ба хожим сэргээх

Өөрийн ажлыг дараах бодит нотолгоогоор шалга: **actual log,bounds,source/config,broken/fixed,completed queue,safety-only limits ил**. [Нэгдсэн рубрик](../../../ASSESSMENT.md)-ийн дөрвөн хэмжээсийг хэрэглэнэ: ≥7/8; арга хэрэглэх ба өөрчилсөн нөхцөлд шилжүүлэх тус бүр 2; зайлшгүй нөхцөлийг оноогоор нөхөхгүй.

Дараагийн суултад тэмдэглэлгүйгээр «interrupted no-error observation яагаад pass биш вэ?» гэж тайлбарла. 1–2 долоо хоногийн дараа багш өгөгдөл эсвэл нөхцөлийг дахин өөрчилж шалгана. Одоо эдгээрийг хийсэн гэж бүртгэхгүй.

## Багшийн лабораторийн файлууд

[Эх код, ажиллуулах команд, хүлээх/бодит гаралт ба хязгаар](../examples/README.md)-ыг энэ нэгжийн дараа ашигла. Энэ нь багшийн тусдаа жишээ; дээрх бие даасан өөрчилсөн ажлын бэлэн шийдэл биш. Хавтасны README тухайн код яг аль ойлголтыг хэрэгжүүлсэн, аль нь гар trace эсвэл native шалгалт хүлээж байгааг ялгана.

## Эх, хувилбар, шалгасан хүрээ

- [Lamport Specifying Systems](https://lamport.azurewebsites.net/tla/book-02-08-08.pdf) — Ch2–3 states/actions; Ch8 fairness; Ch14 TLC. 2026-11-12-нд нээж шалгасан хүрээ: state/action/property-ийн mechanism; бүх номын мөр бүрийн аудит биш.
- [TLA+ release1.7.4](https://github.com/tlaplus/tlaplus/releases/tag/v1.7.4) — Xenophanes release; checksums; liveness fix. 2026-11-12-нд нээж шалгасан хүрээ: official sha1-тай jar системийн TEMP-д тулгасан; TLC2.19 нэг worker-ээр ажилласан.

Эхийн санааг дээрх зохиомол кейс, өөрийн тооцоо/trace-ээр тайлбарласан; эхийн бүтэн хичээл, бодлогын шийдлийг хуулбарлаагүй. 2026-11-13-ны бодит TLC 2.19 / Java 21.0.11, 2 user / 1 resource: broken model SingleOwner counterexample {}→{A}→{A,B}, raw exit code 12; fixed model 5 generated / 3 distinct state, queue 0, no error, exit 0. Broken run-ийн nonzero exit нь зориудын property failure; syntax error биш. Энэ finite safety instance л шалгасан; liveness/fairness, arbitrary parameters, Rocq theorem, production code proof хийгдээгүй.

Дараагийн алхам: энэ нэгжийн гаралтаа хадгалаад [FORM-05](FORM-05.md).

# FORM-02 · Logic, sets, quantifiers

[Курсийн эхлэл](../README.md) · [Суултууд](../SESSIONS.md) · [Шалгуур](../CHECKPOINT.md) · [Төлөвлөгөө](../PLAN.md)

Материал: 2026-11-12. Энэ нь багшийн бэлтгэсэн хичээл; суралцагчийн хийсэн ажил, эзэмшлийн нотолгоо биш. Төлөвлөсөн 4–6 цаг нь уншлага, өөрийн туршилт, засвар, давтлагын баримжаа; агуулгын дээд хязгаар биш.

## Зорилго ба хэрэгтэй суурь

Энэ нэгжийн дараа **predicate, quantifier ба implication-ийг finite хүснэгтэд зөв хэрэглэнэ**. Сууриа шалгах жижиг ажил: Users={A,B},owners={A} үед membership-ийн үнэн/худлыг хэл. Гацвал яг энэ үйлдлийг жижиг өгөгдлөөр давтаж нөхөөд үндсэн жишээндээ ор.

## Бодит жишээнээс ойлголт байгуулах

“u нь owner” гэдэг өгүүлбэр u-ээс хамаарч үнэн/худал болно. Parameter-тэй ийм өгүүлбэрийг predicate гэнэ: Owner(A)=true,Owner(B)=false. ∀u∈Users:P(u) нь хэрэглэгч бүрд P үнэн, ∃u∈Users:P(u) нь дор хаяж нэгэнд үнэн гэсэн утгатай.

Owners={A} үед “бүгд owner” худал, “дор хаяж нэг owner” үнэн. ¬∀u Owner(u) нь “дор хаяж нэг хэрэглэгч owner биш”, харин ∀u ¬Owner(u) нь “хэн ч owner биш” гэсэн өөр шаардлага. Эхний өгүүлбэрт A owner хэвээр байж болно; хоёр дахь нь түүнийг хориглоно. Тэмдгийг үгээр зөв буцааж уншихгүй бол property-ийн утга солигдоно.

P⇒Q нь P үнэн үед Q заавал үнэн байх дүрэм. Owner(u)⇒Authorized(u) нь owner бүр эрхтэйг хэлнэ; эрхтэй бүр owner гэсэн урвууг хэлээгүй. P худал мөр implication-ийг зөрчихгүй. Quantifier-ийн domain хоосон үед universal үнэн, existential худал болох тул vacuous pass-ийг “бодит user-д шалгалаа” гэж тайлагнахгүй.

## Багшийн алхамчилсан жишээ

Багш Users={A,B},authorized={A},owners={A} авна. A дээр true⇒true, B дээр false⇒false: owner→authorized property үнэн. Owners={B} бол B дээр true⇒false тул property эвдэрнэ. Counterexample нь яг B-ийн мөр. Owners={} үед universal authorization property үнэн боловч үйлчилгээ ямар ч user-д ажиллаагүй байж болно.

## Хязгаар ба түгээмэл алдаа

Predicate-ийн нэр зөв байлаа ч доторх formula буруу байж болно. Set membership ба boolean variable-ийг хольж болохгүй. Domain буруу бол хэрэгтэй case огт шалгагдахгүй.

## Чиглүүлэгтэй дадлага

Owners={}, {A},{B},{A,B} дөрвөн state-д ∀/∃/implication-ийн хүснэгт бөглө.

**Hint 1:** Finite quantifier-ийг мөр бүрд дэлгэж унш.

**Hint 2:** ¬∀ ба ∀¬-ийг counterexample-ээр ялга.

Эхлээд өөрийн оролдлогыг хадгалж, дараа нь hint-ийг нэг нэгээр нээ. Багш эхний зөрсөн алхмыг зааж, зөв явсан хэсгийг хэвээр үлдээнэ. Тест эвдэрвэл таамаглал, бодит оролт, ажигласан гаралтыг хамт авч үз.

## Бие даасан өөрчилсөн ажил

2 номын owner mapping-д per-book single-owner predicate бич. User бүр номтой гэсэн өөр property-тай андуурахгүйг trace-ээр харуул.

Хариу/гүйцэтгэсэн кодыг энэ хуудас урьдчилан өгөхгүй. Хадгалах санал: `practice/extended-curriculum/FORM/FORM-02/`. Өгөгдөл, дүрэм, өөрийн үр дүн, тайлбар, ашигласан тусламж, шалгаагүй хүрээг тусдаа тэмдэглэ.

## Шалгах ба хожим сэргээх

Өөрийн ажлыг дараах бодит нотолгоогоор шалга: **domain/membership,∀/∃,negation/implication,empty-domain vacuity-ийн хүснэгттэй**. [Нэгдсэн рубрик](../../../ASSESSMENT.md)-ийн дөрвөн хэмжээсийг хэрэглэнэ: ≥7/8; арга хэрэглэх ба өөрчилсөн нөхцөлд шилжүүлэх тус бүр 2; зайлшгүй нөхцөлийг оноогоор нөхөхгүй.

Дараагийн суултад тэмдэглэлгүйгээр «not-everyone ба everyone-not яагаад өөр вэ?» гэж тайлбарла. 1–2 долоо хоногийн дараа багш өгөгдөл эсвэл нөхцөлийг дахин өөрчилж шалгана. Одоо эдгээрийг хийсэн гэж бүртгэхгүй.

## Багшийн лабораторийн файлууд

[Эх код, ажиллуулах команд, хүлээх/бодит гаралт ба хязгаар](../examples/README.md)-ыг энэ нэгжийн дараа ашигла. Энэ нь багшийн тусдаа жишээ; дээрх бие даасан өөрчилсөн ажлын бэлэн шийдэл биш. Хавтасны README тухайн код яг аль ойлголтыг хэрэгжүүлсэн, аль нь гар trace эсвэл native шалгалт хүлээж байгааг ялгана.

## Эх, хувилбар, шалгасан хүрээ

- [Software Foundations Logic](https://softwarefoundations.cis.upenn.edu/lf-current/Logic.html) — Propositions and Proofs; conjunction/disjunction; quantification. 2026-11-12-нд нээж шалгасан хүрээ: predicate ба proof-ийн ялгаа; Rocq ажиллуулаагүй.

Эхийн санааг дээрх зохиомол кейс, өөрийн тооцоо/trace-ээр тайлбарласан; эхийн бүтэн хичээл, бодлогын шийдлийг хуулбарлаагүй. 2026-11-13-ны бодит TLC 2.19 / Java 21.0.11, 2 user / 1 resource: broken model SingleOwner counterexample {}→{A}→{A,B}, raw exit code 12; fixed model 5 generated / 3 distinct state, queue 0, no error, exit 0. Broken run-ийн nonzero exit нь зориудын property failure; syntax error биш. Энэ finite safety instance л шалгасан; liveness/fairness, arbitrary parameters, Rocq theorem, production code proof хийгдээгүй.

Дараагийн алхам: энэ нэгжийн гаралтаа хадгалаад [FORM-03](FORM-03.md).

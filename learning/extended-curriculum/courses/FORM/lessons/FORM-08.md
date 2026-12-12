# FORM-08 · Загварын бүтээл ба хамгаалалт

[Курсийн эхлэл](../README.md) · [Суултууд](../SESSIONS.md) · [Шалгуур](../CHECKPOINT.md) · [Төлөвлөгөө](../PLAN.md)

Материал: 2026-11-12. Энэ нь багшийн бэлтгэсэн хичээл; суралцагчийн хийсэн ажил, эзэмшлийн нотолгоо биш. Төлөвлөсөн 4–6 цаг нь уншлага, өөрийн туршилт, засвар, давтлагын баримжаа; агуулгын дээд хязгаар биш.

## Зорилго ба хэрэгтэй суурь

Энэ нэгжийн дараа **spec/property/counterexample/fix ба шинэ bounds-ийн evidence-г хамгаална**. Сууриа шалгах жижиг ажил: model-ийн variable ба model-оос гадна үлдсэн зүйлсийг нэрлэ. Гацвал яг энэ үйлдлийг жижиг өгөгдлөөр давтаж нөхөөд үндсэн жишээндээ ор.

## Бодит жишээнээс ойлголт байгуулах

Эцсийн бүтээл natural-language requirement, state/action/property, config, log хооронд мөрөөр mapping хийнэ. No-error гэсэн tool output-ийг хэрэглэгчийн хэрэгцээ батлагдсан гэж шууд солихгүй. Property яг юу илэрхийлж буйг хүн хянах ёстой.

Эхлээд intentional bug-д counterexample гаргаж property үнэхээр мэдрэмтгий эсэхийг харуул. Дараа model засаж ижил config-д run хий. Шинэ user/resource parameter-д graph хэр өөр болохыг таамаглаад actual run хий. Хуучин log шинэ source/config-ийн evidence биш.

Liveness нэмбэл fairness/environment assumption, checker property configuration-ийг нэрлэ. Гар proof outline нэмбэл theorem/logic/number/resource model-ийг заа. Бүрэн mechanized proof хийгээгүйг finite instance pass-аар нуухгүй. Шинэ requirement-д хуучин abstraction хангалттай эсэхийг дахин шалгах нь capstone-ийн гол шилжүүлэлт.

## Багшийн алхамчилсан жишээ

Багшийн2 user/1 ном wrong guard4distinct state хүрч {A,B} counterexample өгсөн; fixed3distinct no-error.3 user хувилбарт {},{A},{B},{C} гэсэн4reachable state гэж гар таамаглаж болно; actual run хүртэл measured биш.2 ном нэмбэл state mapping/per-book invariant/action footprint өөрчлөгдөнө. Хуучин3 state count-ийг шинэ model-ийн expected output болгож хуулж болохгүй.

## Хязгаар ба түгээмэл алдаа

Finite exhaustive search бүх parameter-ийн inductive theorem биш. Fingerprint estimate/abstraction/implementation gap тайланд үлдэнэ. Learner independent нотолгоо actual work-ийн дараа л гарна.

## Чиглүүлэгтэй дадлага

Requirement→predicate→model line→config→log→conclusion хүснэгт хий. Broken/fixed hash/bounds-ийг хавсарга.

**Hint 1:** Parameter солигдоход report metadata-г шинэчил.

**Hint 2:** Code coverage нь property scope-ийн цоорхойг нөхөхгүй.

Эхлээд өөрийн оролдлогыг хадгалж, дараа нь hint-ийг нэг нэгээр нээ. Багш эхний зөрсөн алхмыг зааж, зөв явсан хэсгийг хэвээр үлдээнэ. Тест эвдэрвэл таамаглал, бодит оролт, ажигласан гаралтыг хамт авч үз.

## Бие даасан өөрчилсөн ажил

Багшийн3 user жишээнээс өөр2 resource эсвэл queued request scope сонго. Counterexample/fix,actual finite run,remaining fairness/code limits-тай хамгаал.

Хариу/гүйцэтгэсэн кодыг энэ хуудас урьдчилан өгөхгүй. Хадгалах санал: `practice/extended-curriculum/FORM/FORM-08/`. Өгөгдөл, дүрэм, өөрийн үр дүн, тайлбар, ашигласан тусламж, шалгаагүй хүрээг тусдаа тэмдэглэ.

## Шалгах ба хожим сэргээх

Өөрийн ажлыг дараах бодит нотолгоогоор шалга: **spec/property mapping,actual broken/fixed,new bound,model/code/proof distinctions,later recall artifact ил**. [Нэгдсэн рубрик](../../../ASSESSMENT.md)-ийн дөрвөн хэмжээсийг хэрэглэнэ: ≥7/8; арга хэрэглэх ба өөрчилсөн нөхцөлд шилжүүлэх тус бүр 2; зайлшгүй нөхцөлийг оноогоор нөхөхгүй.

Дараагийн суултад тэмдэглэлгүйгээр «finite pass-ийг arbitrary-parameter proof гэж яагаад нэрлэхгүй вэ?» гэж тайлбарла. 1–2 долоо хоногийн дараа багш өгөгдөл эсвэл нөхцөлийг дахин өөрчилж шалгана. Одоо эдгээрийг хийсэн гэж бүртгэхгүй.

## Багшийн лабораторийн файлууд

[Эх код, ажиллуулах команд, хүлээх/бодит гаралт ба хязгаар](../examples/README.md)-ыг энэ нэгжийн дараа ашигла. Энэ нь багшийн тусдаа жишээ; дээрх бие даасан өөрчилсөн ажлын бэлэн шийдэл биш. Хавтасны README тухайн код яг аль ойлголтыг хэрэгжүүлсэн, аль нь гар trace эсвэл native шалгалт хүлээж байгааг ялгана.

## Эх, хувилбар, шалгасан хүрээ

- [Software Foundations Logic](https://softwarefoundations.cis.upenn.edu/lf-current/Logic.html) — Propositions and Proofs; conjunction/disjunction; quantification. 2026-11-12-нд нээж шалгасан хүрээ: predicate ба proof-ийн ялгаа; Rocq ажиллуулаагүй.
- [Lamport Specifying Systems](https://lamport.azurewebsites.net/tla/book-02-08-08.pdf) — Ch2–3 states/actions; Ch8 fairness; Ch14 TLC. 2026-11-12-нд нээж шалгасан хүрээ: state/action/property-ийн mechanism; бүх номын мөр бүрийн аудит биш.
- [Software Foundations Induction](https://softwarefoundations.cis.upenn.edu/lf-current/Induction.html) — Proof by Induction; induction hypothesis. 2026-11-12-нд нээж шалгасан хүрээ: base/step логик; machine-proof run биш.
- [Software Foundations Hoare](https://softwarefoundations.cis.upenn.edu/plf-current/Hoare.html) — Assertions; Hoare Triples; While Loops. 2026-11-12-нд нээж шалгасан хүрээ: pre/post/loop invariant-ийн нөхцөл.
- [TLA+ release1.7.4](https://github.com/tlaplus/tlaplus/releases/tag/v1.7.4) — Xenophanes release; checksums; liveness fix. 2026-11-12-нд нээж шалгасан хүрээ: official sha1-тай jar системийн TEMP-д тулгасан; TLC2.19 нэг worker-ээр ажилласан.

Эхийн санааг дээрх зохиомол кейс, өөрийн тооцоо/trace-ээр тайлбарласан; эхийн бүтэн хичээл, бодлогын шийдлийг хуулбарлаагүй. 2026-11-13-ны бодит TLC 2.19 / Java 21.0.11, 2 user / 1 resource: broken model SingleOwner counterexample {}→{A}→{A,B}, raw exit code 12; fixed model 5 generated / 3 distinct state, queue 0, no error, exit 0. Broken run-ийн nonzero exit нь зориудын property failure; syntax error биш. Энэ finite safety instance л шалгасан; liveness/fairness, arbitrary parameters, Rocq theorem, production code proof хийгдээгүй.

Дараагийн алхам: энэ нэгжийн гаралтаа хадгалаад [Курсийн төгсгөлийн шалгуур](../CHECKPOINT.md).

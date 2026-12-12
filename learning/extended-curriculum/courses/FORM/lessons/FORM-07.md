# FORM-07 · Refinement ба implementation gap

[Курсийн эхлэл](../README.md) · [Суултууд](../SESSIONS.md) · [Шалгуур](../CHECKPOINT.md) · [Төлөвлөгөө](../PLAN.md)

Материал: 2026-11-12. Энэ нь багшийн бэлтгэсэн хичээл; суралцагчийн хийсэн ажил, эзэмшлийн нотолгоо биш. Төлөвлөсөн 4–6 цаг нь уншлага, өөрийн туршилт, засвар, давтлагын баримжаа; агуулгын дээд хязгаар биш.

## Зорилго ба хэрэгтэй суурь

Энэ нэгжийн дараа **atomic model ба олон алхамт code-ийн refinement gap-ийг илрүүлнэ**. Сууриа шалгах жижиг ажил: check-free→write-owner хоёр алхмыг2 user-д interleave хий. Гацвал яг энэ үйлдлийг жижиг өгөгдлөөр давтаж нөхөөд үндсэн жишээндээ ор.

## Бодит жишээнээс ойлголт байгуулах

Model Acquire нь шалгах+owner солих нэг атом алхам. Бодит code if free:owner=user хоёр observable алхам байж болно. А,Б хоёулаа free уншаад success буцаавал model pass кодод шууд шилжихгүй.

Refinement mapping нь implementation-ийн нарийн state-уудыг model-ийн abstract state-тай холбодог. Зарим code алхам abstract state өөрчлөхгүй stutter; шийдвэрлэх effect нь model action-той нийцэх ёстой. Checker энэ mapping-ийг өөрөө автоматаар олж батлахгүй.

Lock/transaction/compare-and-set зэрэг mechanism atomic boundary хамгаалж болно. Гэхдээ authorization, persistence, exception/crash behavior model-д ороогүй бол тусдаа tests/analysis хэрэгтэй. Model-д observable response/history оруулаагүй бол final owner count зөв харагдсан ч хоёр client success bug нуугдаж болно. Хэрэглэгчийн contract-д хамаарах ажиглалтыг abstraction-оос арилгаж болохгүй.

## Багшийн алхамчилсан жишээ

Багш A.check true;B.check true;A.write A;A.success;B.write B;B.success түүх авна. Final owner B тул count≤1 боловч ганц номыг2 хүнд баталсан. Model-д granted claims эсвэл operation history нэмэх шаардлагатай. DB conditional update WHERE owner IS NULL сонгосон бол affected-row1 үед л success өгөх contract хэрэгтэй; actual DB isolation run-гүйгээр бүх нөхцөлд баталсан гэж хэлэхгүй.

## Хязгаар ба түгээмэл алдаа

Mapping буруу бол зөв theorem-ийг буруу implementation-д хэрэглэнэ. Model checking ба tests өөр gap барина; нэг нь нөгөөг орлохгүй.

## Чиглүүлэгтэй дадлага

Acquire model-ийн нэг алхмыг code-ийн3 алхамтай mapping болго.2success counterexample барих property нэм.

**Hint 1:** Client response-ийг observable behavior-д оруул.

**Hint 2:** Linearization point гэж аль алхмыг үзэж байгаагаа нэрлэ.

Эхлээд өөрийн оролдлогыг хадгалж, дараа нь hint-ийг нэг нэгээр нээ. Багш эхний зөрсөн алхмыг зааж, зөв явсан хэсгийг хэвээр үлдээнэ. Тест эвдэрвэл таамаглал, бодит оролт, ажигласан гаралтыг хамт авч үз.

## Бие даасан өөрчилсөн ажил

Commit-ийн дараах reply loss шинэ history өг. Model-д нэмэх state/action ба бодит DB/network-д үлдэх test-ийг тусгаарла.

Хариу/гүйцэтгэсэн кодыг энэ хуудас урьдчилан өгөхгүй. Хадгалах санал: `practice/extended-curriculum/FORM/FORM-07/`. Өгөгдөл, дүрэм, өөрийн үр дүн, тайлбар, ашигласан тусламж, шалгаагүй хүрээг тусдаа тэмдэглэ.

## Шалгах ба хожим сэргээх

Өөрийн ажлыг дараах бодит нотолгоогоор шалга: **mapping,observable response,atomicity counterexample,fix mechanism,remaining runtime tests ил**. [Нэгдсэн рубрик](../../../ASSESSMENT.md)-ийн дөрвөн хэмжээсийг хэрэглэнэ: ≥7/8; арга хэрэглэх ба өөрчилсөн нөхцөлд шилжүүлэх тус бүр 2; зайлшгүй нөхцөлийг оноогоор нөхөхгүй.

Дараагийн суултад тэмдэглэлгүйгээр «final count зөв ч user contract яаж эвдэрч болох вэ?» гэж тайлбарла. 1–2 долоо хоногийн дараа багш өгөгдөл эсвэл нөхцөлийг дахин өөрчилж шалгана. Одоо эдгээрийг хийсэн гэж бүртгэхгүй.

## Багшийн лабораторийн файлууд

[Эх код, ажиллуулах команд, хүлээх/бодит гаралт ба хязгаар](../examples/README.md)-ыг энэ нэгжийн дараа ашигла. Энэ нь багшийн тусдаа жишээ; дээрх бие даасан өөрчилсөн ажлын бэлэн шийдэл биш. Хавтасны README тухайн код яг аль ойлголтыг хэрэгжүүлсэн, аль нь гар trace эсвэл native шалгалт хүлээж байгааг ялгана.

## Эх, хувилбар, шалгасан хүрээ

- [Lamport Specifying Systems](https://lamport.azurewebsites.net/tla/book-02-08-08.pdf) — Ch2–3 states/actions; Ch8 fairness; Ch14 TLC. 2026-11-12-нд нээж шалгасан хүрээ: state/action/property-ийн mechanism; бүх номын мөр бүрийн аудит биш.
- [Software Foundations Hoare](https://softwarefoundations.cis.upenn.edu/plf-current/Hoare.html) — Assertions; Hoare Triples; While Loops. 2026-11-12-нд нээж шалгасан хүрээ: pre/post/loop invariant-ийн нөхцөл.

Эхийн санааг дээрх зохиомол кейс, өөрийн тооцоо/trace-ээр тайлбарласан; эхийн бүтэн хичээл, бодлогын шийдлийг хуулбарлаагүй. 2026-11-13-ны бодит TLC 2.19 / Java 21.0.11, 2 user / 1 resource: broken model SingleOwner counterexample {}→{A}→{A,B}, raw exit code 12; fixed model 5 generated / 3 distinct state, queue 0, no error, exit 0. Broken run-ийн nonzero exit нь зориудын property failure; syntax error биш. Энэ finite safety instance л шалгасан; liveness/fairness, arbitrary parameters, Rocq theorem, production code proof хийгдээгүй.

Дараагийн алхам: энэ нэгжийн гаралтаа хадгалаад [FORM-08](FORM-08.md).

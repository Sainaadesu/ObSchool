# FORM-03 · State machine ба invariant

[Курсийн эхлэл](../README.md) · [Суултууд](../SESSIONS.md) · [Шалгуур](../CHECKPOINT.md) · [Төлөвлөгөө](../PLAN.md)

Материал: 2026-11-12. Энэ нь багшийн бэлтгэсэн хичээл; суралцагчийн хийсэн ажил, эзэмшлийн нотолгоо биш. Төлөвлөсөн 4–6 цаг нь уншлага, өөрийн туршилт, засвар, давтлагын баримжаа; агуулгын дээд хязгаар биш.

## Зорилго ба хэрэгтэй суурь

Энэ нэгжийн дараа **initial state, next relation, reachable state ба invariant-ийг холбоно**. Сууриа шалгах жижиг ажил: {}→{A}→{} trace-ийн өмнөх/дараах state-ийг ялга. Гацвал яг энэ үйлдлийг жижиг өгөгдлөөр давтаж нөхөөд үндсэн жишээндээ ор.

## Бодит жишээнээс ойлголт байгуулах

State нь model-ийн хувьсагчдын тухайн мөчийн утгын багц. Owners set бидний ганц хувьсагч. Initial predicate owners={} нь хаанаас эхлэх, next relation нь ямар before/after хос зөвшөөрөхийг хэлнэ. Action-ийн guard нь хэзээ алхам боломжтой, update нь дараах утгыг заана.

Acquire(u):owners хоосон үед owners prime={u}. Prime тэмдэг нь дараагийн state болохоос derivative биш. Release(u):u owner байвал дараагийн set-ээс u-г хасна. Guard худал action graph-д edge үүсгэхгүй.

Reachable state нь initial-ээс зөв next алхмуудаар хүрсэн төлөв. Users={A,B} үед зөв model {},{A},{B}-д хүрнэ. {A,B} нь set-ийн хувьд утгатай ч reachable биш. Invariant нь reachable бүх state-д хадгалагдах шаардлага. Математикийн бүх possible set-д үнэн байх шаардлагагүй. Model action атом гэж үзсэн нөхцөлийг бодит кодтой дараа нь тулгах ёстой.

## Багшийн алхамчилсан жишээ

Багш {}→Acquire(A)→{A}→Release(A)→{}→Acquire(B)→{B}. {A} дээр Acquire(B) guard false. Guard-ийг “B owner биш” болгон сулруулбал {A}→{A,B} хүрч count≤1 эвдэрнэ. Property хэвээр боловч reachable graph тэлсэн нь bug-ийн механизм. Үүнийг state list биш action-ийн before/after хосоор харуул.

## Хязгаар ба түгээмэл алдаа

Model Acquire нэг atomic step. Бодит read/check/write олон алхам болбол model pass нь code-д шууд шилжихгүй. Type invariant ба business invariant хоёр тусдаа.

## Чиглүүлэгтэй дадлага

Зөв/буруу guard-ийн2 user graph-ийг бүтэн зурж Init/Next/Invariant-ийг тусдаа бич.

**Hint 1:** Guard худал edge бүү нэм.

**Hint 2:** Owners ба owners prime-ийг2 баганаар бич.

Эхлээд өөрийн оролдлогыг хадгалж, дараа нь hint-ийг нэг нэгээр нээ. Багш эхний зөрсөн алхмыг зааж, зөв явсан хэсгийг хэвээр үлдээнэ. Тест эвдэрвэл таамаглал, бодит оролт, ажигласан гаралтыг хамт авч үз.

## Бие даасан өөрчилсөн ажил

2 номын mapping state нэм. Action-ийн өөрчилдөг хэсгийг тодорхойлж нэг номын update нөгөөг өөрчлөхгүйг trace/property-оор үзүүл.

Хариу/гүйцэтгэсэн кодыг энэ хуудас урьдчилан өгөхгүй. Хадгалах санал: `practice/extended-curriculum/FORM/FORM-03/`. Өгөгдөл, дүрэм, өөрийн үр дүн, тайлбар, ашигласан тусламж, шалгаагүй хүрээг тусдаа тэмдэглэ.

## Шалгах ба хожим сэргээх

Өөрийн ажлыг дараах бодит нотолгоогоор шалга: **Init/Next/guard/update,reachable/unreachable,2trace,atomicity assumption тодорхой**. [Нэгдсэн рубрик](../../../ASSESSMENT.md)-ийн дөрвөн хэмжээсийг хэрэглэнэ: ≥7/8; арга хэрэглэх ба өөрчилсөн нөхцөлд шилжүүлэх тус бүр 2; зайлшгүй нөхцөлийг оноогоор нөхөхгүй.

Дараагийн суултад тэмдэглэлгүйгээр «possible state ба reachable state яагаад өөр вэ?» гэж тайлбарла. 1–2 долоо хоногийн дараа багш өгөгдөл эсвэл нөхцөлийг дахин өөрчилж шалгана. Одоо эдгээрийг хийсэн гэж бүртгэхгүй.

## Багшийн лабораторийн файлууд

[Эх код, ажиллуулах команд, хүлээх/бодит гаралт ба хязгаар](../examples/README.md)-ыг энэ нэгжийн дараа ашигла. Энэ нь багшийн тусдаа жишээ; дээрх бие даасан өөрчилсөн ажлын бэлэн шийдэл биш. Хавтасны README тухайн код яг аль ойлголтыг хэрэгжүүлсэн, аль нь гар trace эсвэл native шалгалт хүлээж байгааг ялгана.

## Эх, хувилбар, шалгасан хүрээ

- [Lamport Specifying Systems](https://lamport.azurewebsites.net/tla/book-02-08-08.pdf) — Ch2–3 states/actions; Ch8 fairness; Ch14 TLC. 2026-11-12-нд нээж шалгасан хүрээ: state/action/property-ийн mechanism; бүх номын мөр бүрийн аудит биш.

Эхийн санааг дээрх зохиомол кейс, өөрийн тооцоо/trace-ээр тайлбарласан; эхийн бүтэн хичээл, бодлогын шийдлийг хуулбарлаагүй. 2026-11-13-ны бодит TLC 2.19 / Java 21.0.11, 2 user / 1 resource: broken model SingleOwner counterexample {}→{A}→{A,B}, raw exit code 12; fixed model 5 generated / 3 distinct state, queue 0, no error, exit 0. Broken run-ийн nonzero exit нь зориудын property failure; syntax error биш. Энэ finite safety instance л шалгасан; liveness/fairness, arbitrary parameters, Rocq theorem, production code proof хийгдээгүй.

Дараагийн алхам: энэ нэгжийн гаралтаа хадгалаад [FORM-04](FORM-04.md).

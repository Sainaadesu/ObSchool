# FORM-05 · Concurrency, safety/liveness, fairness

[Курсийн эхлэл](../README.md) · [Суултууд](../SESSIONS.md) · [Шалгуур](../CHECKPOINT.md) · [Төлөвлөгөө](../PLAN.md)

Материал: 2026-11-12. Энэ нь багшийн бэлтгэсэн хичээл; суралцагчийн хийсэн ажил, эзэмшлийн нотолгоо биш. Төлөвлөсөн 4–6 цаг нь уншлага, өөрийн туршилт, засвар, давтлагын баримжаа; агуулгын дээд хязгаар биш.

## Зорилго ба хэрэгтэй суурь

Энэ нэгжийн дараа **safety/liveness/fairness-ийн өөр үүргийг enabled timeline-аар харуулна**. Сууриа шалгах жижиг ажил: owner count≤1 хэвээр ч Б хэзээ ч авахгүй түүх зур. Гацвал яг энэ үйлдлийг жижиг өгөгдлөөр давтаж нөхөөд үндсэн жишээндээ ор.

## Бодит жишээнээс ойлголт байгуулах

Хэзээ ч2owner үүсэхгүй ч Б-ийн хүсэлтийг үргэлж хойшлуулж болно. Safety нь буруу зүйл болохгүй, liveness нь заасан нөхцөлд хүссэн ахиц эцэстээ гарах тухай. Нэг invariant хоёуланг автоматаар батлахгүй.

Safety violation finite муу prefix-ээр илэрнэ:owners={A,B}. Liveness зөрчил нь хязгааргүй хойшлуулах behavior-тэй холбоотой. Finite10 алхамд Б аваагүйгээс “хэзээ ч авахгүй” гэж дангаар батлахгүй.

Fairness нь scheduler-ийн нэмэлт assumption. Weak fairness-д action тасралтгүй enabled байвал эцэстээ сонгогдоно. Strong fairness нь дахин дахин enabled болж байгаа action-д илүү хүчтэй шаардлага тавина. Environment боломж өгөхгүй байх ба scheduler боломжтой action-ийг үл сонгох хоёр өөр шалтгаан. Fairness-ийг бодит mechanism-гүйгээр хүссэн үр дүнгийн шидэт assumption болгохгүй.

## Багшийн алхамчилсан жишээ

Багш free→Aheld→free→Aheld... түүх авна. Б acquire зөвхөн free мөчүүдэд enabled, дундуур disabled; weak fairness дангаар Б-г заавал сонгохгүй байж болно. Харин queue-ийн эхэнд Б байж service action тасралтгүй enabled бол weak fairness тэр action-ийг үүрд үл сонгох түүхийг хасна. Forever network failure-д action enabled биш бол recovery/delivery assumption тусдаа хэрэгтэй.

## Хязгаар ба түгээмэл алдаа

FORM-04 actual TLC config liveness/fairness шалгаагүй. Safety pass starvation-free баталгаа биш. Strong fairness-ийн implementation өртөг/боломжийг тайлбарла.

## Чиглүүлэгтэй дадлага

Нэг safety, нэг liveness property бич. Starvation trace-ийн enabled мөчүүдийг тэмдэглэ.

**Hint 1:** Тасралтгүй ба давтан enabled гэсэн үгийг бодит timeline-д холбож үз.

**Hint 2:** Network recovery-г scheduler fairness-ээс ялга.

Эхлээд өөрийн оролдлогыг хадгалж, дараа нь hint-ийг нэг нэгээр нээ. Багш эхний зөрсөн алхмыг зааж, зөв явсан хэсгийг хэвээр үлдээнэ. Тест эвдэрвэл таамаглал, бодит оролт, ажигласан гаралтыг хамт авч үз.

## Бие даасан өөрчилсөн ажил

FIFO queue нэмсэн scope-д progress contract зохио. Crash/restart/partition үед юу assumed, юу guaranteed болохыг ялган бич.

Хариу/гүйцэтгэсэн кодыг энэ хуудас урьдчилан өгөхгүй. Хадгалах санал: `practice/extended-curriculum/FORM/FORM-05/`. Өгөгдөл, дүрэм, өөрийн үр дүн, тайлбар, ашигласан тусламж, шалгаагүй хүрээг тусдаа тэмдэглэ.

## Шалгах ба хожим сэргээх

Өөрийн ажлыг дараах бодит нотолгоогоор шалга: **finite safety counterexample,infinite progress behavior,weak/strong fairness,enabled/environment assumptions ил**. [Нэгдсэн рубрик](../../../ASSESSMENT.md)-ийн дөрвөн хэмжээсийг хэрэглэнэ: ≥7/8; арга хэрэглэх ба өөрчилсөн нөхцөлд шилжүүлэх тус бүр 2; зайлшгүй нөхцөлийг оноогоор нөхөхгүй.

Дараагийн суултад тэмдэглэлгүйгээр «single-owner invariant Б-д эцэстээ үйлчлэхийг яагаад батлахгүй вэ?» гэж тайлбарла. 1–2 долоо хоногийн дараа багш өгөгдөл эсвэл нөхцөлийг дахин өөрчилж шалгана. Одоо эдгээрийг хийсэн гэж бүртгэхгүй.

## Багшийн лабораторийн файлууд

[Эх код, ажиллуулах команд, хүлээх/бодит гаралт ба хязгаар](../examples/README.md)-ыг энэ нэгжийн дараа ашигла. Энэ нь багшийн тусдаа жишээ; дээрх бие даасан өөрчилсөн ажлын бэлэн шийдэл биш. Хавтасны README тухайн код яг аль ойлголтыг хэрэгжүүлсэн, аль нь гар trace эсвэл native шалгалт хүлээж байгааг ялгана.

## Эх, хувилбар, шалгасан хүрээ

- [Lamport Specifying Systems](https://lamport.azurewebsites.net/tla/book-02-08-08.pdf) — Ch2–3 states/actions; Ch8 fairness; Ch14 TLC. 2026-11-12-нд нээж шалгасан хүрээ: state/action/property-ийн mechanism; бүх номын мөр бүрийн аудит биш.

Эхийн санааг дээрх зохиомол кейс, өөрийн тооцоо/trace-ээр тайлбарласан; эхийн бүтэн хичээл, бодлогын шийдлийг хуулбарлаагүй. 2026-11-13-ны бодит TLC 2.19 / Java 21.0.11, 2 user / 1 resource: broken model SingleOwner counterexample {}→{A}→{A,B}, raw exit code 12; fixed model 5 generated / 3 distinct state, queue 0, no error, exit 0. Broken run-ийн nonzero exit нь зориудын property failure; syntax error биш. Энэ finite safety instance л шалгасан; liveness/fairness, arbitrary parameters, Rocq theorem, production code proof хийгдээгүй.

Дараагийн алхам: энэ нэгжийн гаралтаа хадгалаад [FORM-06](FORM-06.md).

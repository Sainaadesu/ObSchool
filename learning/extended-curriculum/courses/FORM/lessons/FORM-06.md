# FORM-06 · Proof-ийн алхам, induction, Hoare idea

[Курсийн эхлэл](../README.md) · [Суултууд](../SESSIONS.md) · [Шалгуур](../CHECKPOINT.md) · [Төлөвлөгөө](../PLAN.md)

Материал: 2026-11-12. Энэ нь багшийн бэлтгэсэн хичээл; суралцагчийн хийсэн ажил, эзэмшлийн нотолгоо биш. Төлөвлөсөн 4–6 цаг нь уншлага, өөрийн туршилт, засвар, давтлагын баримжаа; агуулгын дээд хязгаар биш.

## Зорилго ба хэрэгтэй суурь

Энэ нэгжийн дараа **loop-ийн base/step/exit ба termination variant-тай proof outline бичнэ**. Сууриа шалгах жижиг ажил: i=0,total=0-оос1..n нэмэх эхний2 алхмыг trace хий. Гацвал яг энэ үйлдлийг жижиг өгөгдлөөр давтаж нөхөөд үндсэн жишээндээ ор.

## Бодит жишээнээс ойлголт байгуулах

Оролтын n нь 0 буюу түүнээс их бүхэл тоо, тооцоо нь overflow-гүй математик бүхэл тоон дээр хийгдэнэ гэж эхлээд тохиръё. Loop: i=0,total=0; i<n үед i=i+1,total=total+i. Дунд нь total яг юуг нийлүүлснийг хэлэх invariant сонгоё: total=1+…+i,0≤i≤n. Энэ өгүүлбэр loop-ийн эхлэл, body, төгсгөлийг холбоно. n<0-ийг зөвшөөрвөл эхний 0≤i≤n нөхцөл биелэхгүй тул энэ proof тэр оролтыг хамрахгүй.

Base нь эхлэлд invariant үнэн:хоосон нийлбэр0. Step нь invariant үнэн state-ээс нэг body хийсний дараа мөн үнэнг батална. Хэдэн n туршаад таах нь step proof биш. Exit-д guard худал болон invariant-ийг хамтад хэрэглэж postcondition гаргана.

Hoare triple {P}code{Q} нь P-ээс code хэвийн төгсвөл Q хангах partial correctness санаа. Termination тусдаа: variant n−i нь сөрөг биш бүхэл тоо бөгөөд алхам бүр буурна. Overflow-гүй математик integer assumption бодит fixed-width кодод автоматаар үйлчлэхгүй. Proof нь ямар model/logic-д хамаарахыг эхэнд тогтооно.

## Багшийн алхамчилсан жишээ

Багш n3. i0,total0→i1,total1→i2,total3→i3,total6. Ерөнхий step-д total=1+…+i, дараа total шинэ=total+(i+1)=1+…+(i+1). Exit i≥n бөгөөд invariant i≤n тул i=n. Variant0-д хүрч төгсөнө. Хэрэв total+=i-г i+=1-ээс өмнө хийвэл ижил invariant хадгалагдахгүй; proof outline бодит update order-той таарах ёстой.

## Хязгаар ба түгээмэл алдаа

Энэ гар proof outline; Rocq/Lean machine-check run биш. Partial/total correctness ялгаатай. Input/number model тодорхойгүй code theorem зарлахгүй.

## Чиглүүлэгтэй дадлага

P,invariant,guard,body,Q,variant гэсэн6 мөрийн холбоо гарга. n0 boundary-г шалга.

**Hint 1:** Хуучин i ба шинэ i-г тусдаа тэмдэглэ.

**Hint 2:** Exit-д invariant ба guard-ийн үгүйсгэлийг хамтад хэрэглэ.

Эхлээд өөрийн оролдлогыг хадгалж, дараа нь hint-ийг нэг нэгээр нээ. Багш эхний зөрсөн алхмыг зааж, зөв явсан хэсгийг хэвээр үлдээнэ. Тест эвдэрвэл таамаглал, бодит оролт, ажигласан гаралтыг хамт авч үз.

## Бие даасан өөрчилсөн ажил

List-ийн эхний i элементийн sum loop-д invariant/base/step/exit/termination гарга. Empty list ба invalid bound-ийн contract-ийг нэм.

Хариу/гүйцэтгэсэн кодыг энэ хуудас урьдчилан өгөхгүй. Хадгалах санал: `practice/extended-curriculum/FORM/FORM-06/`. Өгөгдөл, дүрэм, өөрийн үр дүн, тайлбар, ашигласан тусламж, шалгаагүй хүрээг тусдаа тэмдэглэ.

## Шалгах ба хожим сэргээх

Өөрийн ажлыг дараах бодит нотолгоогоор шалга: **base/step/exit,pre/postcondition,decreasing variant,boundary/number model,proof scope ил**. [Нэгдсэн рубрик](../../../ASSESSMENT.md)-ийн дөрвөн хэмжээсийг хэрэглэнэ: ≥7/8; арга хэрэглэх ба өөрчилсөн нөхцөлд шилжүүлэх тус бүр 2; зайлшгүй нөхцөлийг оноогоор нөхөхгүй.

Дараагийн суултад тэмдэглэлгүйгээр «хэдэн жишээ induction-ийн step-ийг яагаад орлохгүй вэ?» гэж тайлбарла. 1–2 долоо хоногийн дараа багш өгөгдөл эсвэл нөхцөлийг дахин өөрчилж шалгана. Одоо эдгээрийг хийсэн гэж бүртгэхгүй.

## Багшийн лабораторийн файлууд

[Эх код, ажиллуулах команд, хүлээх/бодит гаралт ба хязгаар](../examples/README.md)-ыг энэ нэгжийн дараа ашигла. Энэ нь багшийн тусдаа жишээ; дээрх бие даасан өөрчилсөн ажлын бэлэн шийдэл биш. Хавтасны README тухайн код яг аль ойлголтыг хэрэгжүүлсэн, аль нь гар trace эсвэл native шалгалт хүлээж байгааг ялгана.

## Эх, хувилбар, шалгасан хүрээ

- [Software Foundations Induction](https://softwarefoundations.cis.upenn.edu/lf-current/Induction.html) — Proof by Induction; induction hypothesis. 2026-11-12-нд нээж шалгасан хүрээ: base/step логик; machine-proof run биш.
- [Software Foundations Hoare](https://softwarefoundations.cis.upenn.edu/plf-current/Hoare.html) — Assertions; Hoare Triples; While Loops. 2026-11-12-нд нээж шалгасан хүрээ: pre/post/loop invariant-ийн нөхцөл.

Эхийн санааг дээрх зохиомол кейс, өөрийн тооцоо/trace-ээр тайлбарласан; эхийн бүтэн хичээл, бодлогын шийдлийг хуулбарлаагүй. 2026-11-13-ны бодит TLC 2.19 / Java 21.0.11, 2 user / 1 resource: broken model SingleOwner counterexample {}→{A}→{A,B}, raw exit code 12; fixed model 5 generated / 3 distinct state, queue 0, no error, exit 0. Broken run-ийн nonzero exit нь зориудын property failure; syntax error биш. Энэ finite safety instance л шалгасан; liveness/fairness, arbitrary parameters, Rocq theorem, production code proof хийгдээгүй.

Дараагийн алхам: энэ нэгжийн гаралтаа хадгалаад [FORM-07](FORM-07.md).

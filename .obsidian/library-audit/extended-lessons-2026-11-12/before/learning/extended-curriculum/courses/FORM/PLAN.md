# FORM — Формал арга ба зөв байдлын баталгаажуулалт

[Нэгдсэн зам](../../README.md) · [Эхүүд](SOURCES.md) · [Үнэлгээ](../../ASSESSMENT.md)

Төлөвлөгөө · 2026-11-11. **8 нэгж, 32–48 цаг.** Цаг нь зохиогчийн баримжаа. Энэ удаа formal specification, model checker эсвэл proof assistant ажиллуулаагүй.

## Эхний бодит объект

Номын санд ганц хувийг хоёр хүн зэрэг захиалж байна. “Нэг хувийг нэг агшинд хоёр хүн эзэмшихгүй” гэсэн дүрмийг энгийн өгүүлбэрээр бичнэ. Эзэмшигч хоосон/А/Б гэсэн гурван төлөв, захиалах/буцаах гэсэн шилжилтийг цаасан карт дээр байгуулна. Дараа нь энэ жижиг ертөнцийг specification, invariant, state space гэсэн нэртэй холбоно.

Төгсөхөд шаардлагыг шалгаж болох дүрэм болгох, жижиг finite model-д эсрэг жишээ олох, энгийн proof-ийн алхмыг тайлбарлах, model ба бодит кодын заагийг хэлэх чадвартай болно. Finite instance-ийг exhaustive шалгасан нь бүх хэмжээний production code-г математик аргаар нотолсон гэсэн үг биш.

## Суурь ба хэрэгсэл сонгох

- [C02](../../../lessons/C02/C02-03.md): function contract, тест, нөхцөл, loop, state өөрчлөлт.
- [C03](../../../lessons/C03/C03-01.md): implication, олонлог, функц, invariant. `and/or/not`, “бүх”, “дор хаяж нэг”-ийг жижиг хүснэгтээр нөхнө.
- Concurrency-ийн кейст [C04](../../../lessons/C04/C04-01.md)-ийн process ба interleaving; [DIST](../DIST/PLAN.md) бүтнээр заавал дуусгахгүй.
- Суурийн нэг гол tool: TLA+/PlusCal ба TLC. Proof assistant-ийн ойлголтыг жижиг жишээгээр үзүүлж болно; Rocq ба TLA+-ийг зэрэг бүтнээр суулгаж сурах үүрэг өгөхгүй.
- Хэрэгсэл суулгахын өмнө цаасан төлөв/шилжилт, predicate-ээ зөв тайлбарласан байна. Tool syntax нь математикийн утгыг орлохгүй.

## Заах арга

Шаардлага → зөв/буруу history → төлөв ба шилжилт → шалгах property → counterexample → засвар гэсэн дараалалтай. Багш өөр нэг lock-ийн жишээгээр нэг алдааг олж засна; суралцагч номын өөрчилсөн кейсийг өөрөө загварчилна.

Safety буюу буруу үйл явдал болохгүй байх, liveness буюу тодорхой нөхцөлд хүссэн ахиц эцэстээ гарахыг өөр түүхээр байгуулна. Fairness ба environment-ийн таамаглалыг өгөхгүйгээр progress баталсан гэж бичүүлэхгүй.

## Нэгжүүд

| ID | Гол ойлголт | Заах үйлдэл | Өөрийн ажил ба нотолгоо | Цаг |
| --- | --- | --- | --- | --- |
| FORM-01 | Шаардлага, contract, property | “Зөв ажиллах” гэсэн бүдэг хүсэлтийг оролт/гаралт/хориглох үр дүн болгож задлана | Ном захиалгын 3 шалгаж болох шаардлага, counterexample | 4–6 |
| FORM-02 | Logic, sets, quantifiers | 2 хэрэглэгч, 1 номын хүснэгтэд өгүүлбэрийн үнэн/худлыг шалгана | Predicate-ийн үгэн ба тэмдэгт хувилбар, boundary case | 4–6 |
| FORM-03 | State machine ба invariant | Төлөвийн картуудаар reachable/unreachable байдлыг ялгана | Initial state, next relation, invariant; гараар явуулсан 2 trace | 4–6 |
| FORM-04 | Model checking ба counterexample | Finite model-ийн бүх боломжит шилжилтийг tool-оор хайлгаж, эвдэрсэн trace-ийг буцааж уншина | Яг model bound/parameter, checker output, алдааны тайлбар | 4–6 |
| FORM-05 | Concurrency, safety/liveness, fairness | Нэг хүсэлт үргэлж шахагдан гацах түүхээр invariant дангаараа хангалтгүйг үзүүлнэ | Safety ба liveness-ийн тусдаа property, fairness-ийн ил assumption | 4–6 |
| FORM-06 | Proof-ийн алхам, induction, Hoare idea | Жижиг loop-ийн өмнөх/дараах нөхцөл ба invariant-ийг гараар холбоно | Нэг proof outline, base/step, хэрэгтэй assumption; tool proof бол яг theorem-ээ заах | 4–6 |
| FORM-07 | Refinement ба implementation gap | Загварын нэг atomic алхам кодод олон үйлдэл болсныг харьцуулна | Model→code mapping, зөрөх failure case, тестээр нөхөх зүйл | 4–6 |
| FORM-08 | Загварын бүтээл ба хамгаалалт | Өмнөх specification-ийг нэгтгээд хэрэглэгч/нөөцийн шинэ нөхцөл өгнө | Spec, properties, counterexample/fix, шалгасан bound, дараах давтлага | 4–6 |

Нийт **8 × 4–6 = 32–48 цаг**. Specification нэгжүүдээр хуримтлагдана. Уншлага, feedback, tool-ийн жижиг lab, хожмын богино сэргээн саналт багтсан; нэмэлт бүрэн proof-assistant курс багтаагүй.

## Бүтээл ба төгсөх шалгуур

Бүтээл: хоёр/гурван хэрэглэгч, хязгаартай номын захиалгын model; зөвшөөрсөн state space нь тодорхой. “Олдохгүй алдаа” ба “энэ model-д байхгүйг шалгасан алдаа”-г ялгана.

- Natural-language шаардлага ба formal property хооронд мөрөөр нь mapping байна.
- Initial/next relation болон шалгах invariant утгаа зөв илэрхийлсэн байна.
- Санаатай эвдэрсэн хувилбар counterexample гаргаж, зассан model тухайн property-г тогтоосон finite instance-д хангана.
- Parameters/bounds, fairness, node/storage assumptions, tool/version, checker log-ийг хадгална.
- Шинэ нөөц/хэрэглэгчийн нөхцөлд model эсвэл property-г өөрчилж, өмнөх дүгнэлтийн аль нь хүчингүй болохыг тайлбарлана.
- 1–2 долоо хоногийн дараа шинэ counterexample-ийг тэмдэглэлгүй уншиж, model/код/тестийн заагийг хэлнэ. Богино ажлын цаг FORM-08-д багтсан.

Хэрэв executable implementation нэмсэн бол өөрийн source coverage ≥80% болон зайлшгүй зан үйлийн тесттэй байна. Specification-ийн model-checking амжилтыг executable coverage болгож тооцохгүй.

## Буруу баталгаанаас зайлсхийх нь

- Model checker finite instance-ийн бүх reachable state-ийг шалгаж болно; тэр instance-ээс бүх parameter-д дүгнэх тусдаа proof хэрэгтэй.
- Specification буруу шаардлага бичсэн бол tool түүнийг зөв шалгаад ч хэрэглэгчийн хэрэгцээг батлахгүй.
- Test, property-based test, bounded model exploration, deductive proof-ийн нотолгооны хүрээ өөр.
- Theorem proof нь заасан model/logic/assumptions дотор хүчинтэй; compiler/runtime/network/implementation mapping-ийг автоматаар батлахгүй.
- “Алдаа олдсонгүй” гэсэн тайлан tool-ийн configuration, дууссан эсэх, state coverage-гүйгээр хангалтгүй.

## Дараагийн гүнзгийрэл

Rocq/Lean дахь machine-checked induction, separation logic, refinement proof, model abstraction, symbolic checking-ийг нэгийг сонгон нэмэлт prerequisite ба цагтай төлөвлөнө. [PLT](../PLT/PLAN.md)-ийн semantics, [DIST](../DIST/PLAN.md)-ийн protocol, [ARCH](../ARCH/PLAN.md)-ийн safety шаардлагад холбож болно.

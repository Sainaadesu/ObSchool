# FORM · Хичээлүүд

Нэг номын finite state model-оор logic/invariant/counterexample/proof-ийн заагийг судална.2 user safety fixture TLC-ээр бодитоор шалгасан.

[Төлөвлөгөө](PLAN.md) · [Эхүүд](SOURCES.md) · [Суултууд](SESSIONS.md) · [Шалгуур](CHECKPOINT.md) · [Бэлтгэлийн хил](BUILD_STATUS.md) · [Нийт сан](../../README.md)

8 бүтэн нэгжийн тайлбар, багшийн жишээ, шийдээгүй ажил бэлтгэгдсэн. Өмнөх PLAN-ийн хамралтыг хадгалсан; бүх runtime лабораторийг ажилласан гэж үзэхгүй. Доорх дарааллаар нэг гол ажлаа сонго.

[Багшийн лаборатори: эх код, команд, хүлээх/бодит гаралт](examples/README.md). Бодит шалгалтын хүрээ ба хийгдээгүй native/live ажлыг [BUILD_STATUS](BUILD_STATUS.md)-оос ялгаж унш.

| Нэгж | Агуулга | Төлөвлөсөн өөрийн бүтээл |
| --- | --- | --- |
| [FORM-01](lessons/FORM-01.md) | Шаардлага, contract, property | Ном захиалгын 3 шалгаж болох шаардлага, counterexample |
| [FORM-02](lessons/FORM-02.md) | Logic, sets, quantifiers | Predicate-ийн үгэн ба тэмдэгт хувилбар, boundary case |
| [FORM-03](lessons/FORM-03.md) | State machine ба invariant | Initial state, next relation, invariant; гараар явуулсан 2 trace |
| [FORM-04](lessons/FORM-04.md) | Model checking ба counterexample | Яг model bound/parameter, checker output, алдааны тайлбар |
| [FORM-05](lessons/FORM-05.md) | Concurrency, safety/liveness, fairness | Safety ба liveness-ийн тусдаа property, fairness-ийн ил assumption |
| [FORM-06](lessons/FORM-06.md) | Proof-ийн алхам, induction, Hoare idea | Нэг proof outline, base/step, хэрэгтэй assumption; tool proof бол яг theorem-ээ заах |
| [FORM-07](lessons/FORM-07.md) | Refinement ба implementation gap | Model→code mapping, зөрөх failure case, тестээр нөхөх зүйл |
| [FORM-08](lessons/FORM-08.md) | Загварын бүтээл ба хамгаалалт | Spec, properties, counterexample/fix, шалгасан bound, дараах давтлага |

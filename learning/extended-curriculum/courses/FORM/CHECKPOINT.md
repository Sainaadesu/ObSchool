# FORM · Нотолгоо ба төгсөх шалгуур

[Курс](README.md) · [Нэгдсэн үнэлгээ](../../ASSESSMENT.md) · [Суулт](SESSIONS.md)

Дөрвөн хэмжээс тус бүр 0–2; ≥7/8, арга хэрэглэх/өөр нөхцөлд шилжүүлэх тус бүр 2. Хүснэгтийн зайлшгүй нөхцөлийг тоон дунджаар нөхөхгүй. Багшийн жишээ ба AI код нь суралцагчийн бие даасан бүтээл биш.

| Нэгж | Зайлшгүй шалгах зүйл | Хадгалах бүтээл |
| --- | --- | --- |
| [FORM-01](lessons/FORM-01.md) | 3testable шаардлага, pre/post/failure contract, counterexample, model boundary тодорхой | Ном захиалгын 3 шалгаж болох шаардлага, counterexample |
| [FORM-02](lessons/FORM-02.md) | domain/membership,∀/∃,negation/implication,empty-domain vacuity-ийн хүснэгттэй | Predicate-ийн үгэн ба тэмдэгт хувилбар, boundary case |
| [FORM-03](lessons/FORM-03.md) | Init/Next/guard/update,reachable/unreachable,2trace,atomicity assumption тодорхой | Initial state, next relation, invariant; гараар явуулсан 2 trace |
| [FORM-04](lessons/FORM-04.md) | actual log,bounds,source/config,broken/fixed,completed queue,safety-only limits ил | Яг model bound/parameter, checker output, алдааны тайлбар |
| [FORM-05](lessons/FORM-05.md) | finite safety counterexample,infinite progress behavior,weak/strong fairness,enabled/environment assumptions ил | Safety ба liveness-ийн тусдаа property, fairness-ийн ил assumption |
| [FORM-06](lessons/FORM-06.md) | base/step/exit,pre/postcondition,decreasing variant,boundary/number model,proof scope ил | Нэг proof outline, base/step, хэрэгтэй assumption; tool proof бол яг theorem-ээ заах |
| [FORM-07](lessons/FORM-07.md) | mapping,observable response,atomicity counterexample,fix mechanism,remaining runtime tests ил | Model→code mapping, зөрөх failure case, тестээр нөхөх зүйл |
| [FORM-08](lessons/FORM-08.md) | spec/property mapping,actual broken/fixed,new bound,model/code/proof distinctions,later recall artifact ил | Spec, properties, counterexample/fix, шалгасан bound, дараах давтлага |

## Нэгдсэн бүтээл

Сүүлийн [FORM-08](lessons/FORM-08.md)-ийн өөрчилсөн кейсийг өмнөх нэгжүүдийн өөрийн artifact-тай холбо. Шинэ нөхцөлд хүчинтэй хэвээр ба хүчингүй болсон таамаглалаа нэрлэ. Үр дүнг тайлбар, эсрэг кейс, эх ба бодит ажиллуулалтын хилтэй хамгаал. Capstone сайн байсан нь харуулаагүй өмнөх бүх чадварыг автоматаар батлахгүй.

## Ажиллуулалтын хил

2026-11-13-ны бодит TLC 2.19 / Java 21.0.11, 2 user / 1 resource: broken model SingleOwner counterexample {}→{A}→{A,B}, raw exit code 12; fixed model 5 generated / 3 distinct state, queue 0, no error, exit 0. Broken run-ийн nonzero exit нь зориудын property failure; syntax error биш. Энэ finite safety instance л шалгасан; liveness/fairness, arbitrary parameters, Rocq theorem, production code proof хийгдээгүй.

Executable source нэмсэн бол тухайн өөрийн source-ийн coverage ≥80%, зайлшгүй зөв/буруу оролт, integrity, failure кейстэй байна. Model checking, trace болон coverage нь өөр өөр нотолгоо. Бодит command/version/input/output үгүй бол runtime шалгуур хүлээгдэнэ; материал бэлэн байдлыг суралцагчийн тэнцсэн төлөв болгохгүй.

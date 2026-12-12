# PLT · Нотолгоо ба төгсөх шалгуур

[Курс](README.md) · [Нэгдсэн үнэлгээ](../../ASSESSMENT.md) · [Суулт](SESSIONS.md)

Дөрвөн хэмжээс тус бүр 0–2; ≥7/8, арга хэрэглэх/өөр нөхцөлд шилжүүлэх тус бүр 2. Хүснэгтийн зайлшгүй нөхцөлийг тоон дунджаар нөхөхгүй. Багшийн жишээ ба AI код нь суралцагчийн бие даасан бүтээл биш.

| Нэгж | Зайлшгүй шалгах зүйл | Хадгалах бүтээл |
| --- | --- | --- |
| [PLT-01](lessons/PLT-01.md) | syntax/evaluation-ийн тусдаа дүрэм, зөв/буруу AST, host behavior-оос ялгасан хэлний гэрээтэй | Жижиг хэлний syntax ба evaluation дүрмийг энгийн үгээр бичих |
| [PLT-02](lessons/PLT-02.md) | төгсөх/гацах/үргэлжлэх trace, evaluation-order-ийн үр дагавар, capture-оос хамгаалах нөхцөлийг ялгасан | Төгсөх/алдах/үргэлжлэх гурван trace; strategy солих үр дагавар |
| [PLT-03](lessons/PLT-03.md) | closure=body+environment, lexical/dynamic хайлт, parameter shadowing ба гаднах env хадгалалтын нотолгоотой | Shadowing, lexical/dynamic scope-ийн ялгааг шинэ кейсээр харуулах |
| [PLT-04](lessons/PLT-04.md) | typing rules, environment ялгаа, If/operand mismatch, зөв AST ба static/runtime илрүүлэх мөч ил | Тоо/boolean/нөхцөлтэй жижиг хэлний type checker ба тайлбартай татгалзалт |
| [PLT-05](lessons/PLT-05.md) | үл мэдэгдэх тэмдэг бүрийн утга, constraint-ийн эх үүсвэр, зөрчлийн шалтгаан, polymorphism-ийн хүрээ ил | Нэг function-ийн төрлийг inference хийх; үл нийцэх constraints-ийг тайлбарлах |
| [PLT-06](lessons/PLT-06.md) | alias/mutation trace, immutable return, exception/crash effect, interface-ийн success/failure contract ялгасан | Mutation/exception-ийн ажиглагдах нөлөө ба interface-ийн дүрэм |
| [PLT-07](lessons/PLT-07.md) | closed/value/step/type нөхцөл, progress/preservation-ийн өөр үүрэг, бодит counterexample, proof хийгдээгүй хил ил | Жижиг дүрмийн progress/preservation санааны нөхцөл, эсрэг жишээ; бүрэн proof гэж нэрлэхгүй |
| [PLT-08](lessons/PLT-08.md) | нэг rule-ийн diff, before/after program suite, causal explanation, test/coverage scope ба formal proof-ийн хил тодорхой | Хэлний гэрээ, програмын багц, өөрчилсөн дүрмийн тайлбар, дараах сэргээн саналт |

## Нэгдсэн бүтээл

Сүүлийн [PLT-08](lessons/PLT-08.md)-ийн өөрчилсөн кейсийг өмнөх нэгжүүдийн өөрийн artifact-тай холбо. Шинэ нөхцөлд хүчинтэй хэвээр ба хүчингүй болсон таамаглалаа нэрлэ. Үр дүнг тайлбар, эсрэг кейс, эх ба бодит ажиллуулалтын хилтэй хамгаал. Capstone сайн байсан нь харуулаагүй өмнөх бүх чадварыг автоматаар батлахгүй.

## Ажиллуулалтын хил

2026-11-13-нд багшийн tuple AST-ийн small-step evaluation, type checking, lexical/dynamic closure, fuel exhaustion ба immutable capture-ийн тестийг бодитоор ажиллуулав. Binder-гүй substitution, тоо/Bool/add/if гэсэн хязгаарласан загвар; polymorphic inference, capture-avoiding lambda substitution, soundness theorem/Rocq run хийгдээгүй.

Executable source нэмсэн бол тухайн өөрийн source-ийн coverage ≥80%, зайлшгүй зөв/буруу оролт, integrity, failure кейстэй байна. Model checking, trace болон coverage нь өөр өөр нотолгоо. Бодит command/version/input/output үгүй бол runtime шалгуур хүлээгдэнэ; материал бэлэн байдлыг суралцагчийн тэнцсэн төлөв болгохгүй.

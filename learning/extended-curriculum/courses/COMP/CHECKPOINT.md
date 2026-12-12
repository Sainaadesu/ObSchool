# COMP · Нотолгоо ба төгсөх шалгуур

[Курс](README.md) · [Нэгдсэн үнэлгээ](../../ASSESSMENT.md) · [Суулт](SESSIONS.md)

Дөрвөн хэмжээс тус бүр 0–2; ≥7/8, арга хэрэглэх/өөр нөхцөлд шилжүүлэх тус бүр 2. Хүснэгтийн зайлшгүй нөхцөлийг тоон дунджаар нөхөхгүй. Багшийн жишээ ба AI код нь суралцагчийн бие даасан бүтээл биш.

| Нэгж | Зайлшгүй шалгах зүйл | Хадгалах бүтээл |
| --- | --- | --- |
| [COMP-01](lessons/COMP-01.md) | 6 оролтод зөвшөөрөх/татгалзах шат тодорхой; зөв тооцооны token, AST, зааврын trace утга хадгалсан | Хэлний зөвшөөрөх/татгалзах 6 оролт, хүлээх утга, pipeline зураг |
| [COMP-02](lessons/COMP-02.md) | зөв token, EOF, тайлбар, үл мэдэгдэх тэмдэг, CRLF/tab-ийн гэрээ болон байрлалын regression тесттэй | Токенчлол, үл мэдэгдэх тэмдэгтийн мөр/баганын тест |
| [COMP-03](lessons/COMP-03.md) | precedence, associativity, nested parentheses, дутуу/илүү хаалт ба trailing token-ийг тусад нь шалгасан | Жижиг grammar, recursive-descent parser, буруу хаалтын онош |
| [COMP-04](lessons/COMP-04.md) | unknown name, Bool/Number зөрчил, зөв nested expression ба source span-ийн кейс тусдаа; domain correctness-ийг төрөлтэй андуураагүй | Нэр олдохгүй, төрөл зөрөх кейсийг AST-ээс илрүүлэх |
| [COMP-05](lessons/COMP-05.md) | AST trace, lexical environment, unknown-name error, immutable outer environment болон integer/overflow policy ил | Тайлбарлагч, scope ба overflow/тоо бодлогын бичмэл дүрэм |
| [COMP-06](lessons/COMP-06.md) | AST→IR утга, stack underflow/final size, undefined LOAD, noncommutative operand order-ийн тесттэй | AST → хязгаарласан IR; interpreter-тай ижил гаралтын тест |
| [COMP-07](lessons/COMP-07.md) | хоёр branch trace, call/return environment, argument mismatch, lazy branch evaluation ба scope-ийн ялгаа ил | Branch/function-ий нэг боломж, аль зам биелэх trace |
| [COMP-08](lessons/COMP-08.md) | pass-ийн precondition, immutable AST, semantic differential tests, effect/error counterexample болон performance-ийн батлаагүй хил ил | Нэг жижиг pass, тэнцүү/тэнцүү бусын эсрэг жишээ |
| [COMP-09](lessons/COMP-09.md) | target/version, IR/object/link/runtime зааг, бодит command/output эсвэл native acceptance pending төлөв зөв ялгасан | Тохирсон LLVM орчинд нэг илэрхийллийг object→executable болгосон команд/гаралт; боломжгүй бол энэ шалгуур хүлээгдэнэ |
| [COMP-10](lessons/COMP-10.md) | spec↔implementation↔test mapping, зайлшгүй errors, шинэ өөрчилсөн behavior, ≥80% executable coverage scope болон native pending хил зөв | Хэлний spec, бүтээл, regression, өөрчилсөн ажил, хожмын дахин тайлбар |

## Нэгдсэн бүтээл

Сүүлийн [COMP-10](lessons/COMP-10.md)-ийн өөрчилсөн кейсийг өмнөх нэгжүүдийн өөрийн artifact-тай холбо. Шинэ нөхцөлд хүчинтэй хэвээр ба хүчингүй болсон таамаглалаа нэрлэ. Үр дүнг тайлбар, эсрэг кейс, эх ба бодит ажиллуулалтын хилтэй хамгаал. Capstone сайн байсан нь харуулаагүй өмнөх бүх чадварыг автоматаар батлахгүй.

## Ажиллуулалтын хил

2026-11-13-нд багшийн mini_language.py-ийн lexer → parser → interpreter → stack IR/VM → constant folding зам, буруу syntax/name/type/AST/IR болон input хадгалах тестийг бодитоор ажиллуулав. Энэ нь COMP-01–06,08-ийн хязгаарласан арифметик жишээ; source-span static checker, branch/function/native backend-ийг бүрэн хэрэгжүүлээгүй. C/LLVM IR/main эх ба команд бэлэн, native compile/link/runtime acceptance хүлээгдэнэ.

Executable source нэмсэн бол тухайн өөрийн source-ийн coverage ≥80%, зайлшгүй зөв/буруу оролт, integrity, failure кейстэй байна. Model checking, trace болон coverage нь өөр өөр нотолгоо. Бодит command/version/input/output үгүй бол runtime шалгуур хүлээгдэнэ; материал бэлэн байдлыг суралцагчийн тэнцсэн төлөв болгохгүй.

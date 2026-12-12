# COMP · Хичээлүүд

Бичвэрээс утга хадгалсан заавар үүсэх урсгалыг нэг жижиг хэлээр судална. Python reference ба native LLVM замыг ялгана.

[Төлөвлөгөө](PLAN.md) · [Эхүүд](SOURCES.md) · [Суултууд](SESSIONS.md) · [Шалгуур](CHECKPOINT.md) · [Бэлтгэлийн хил](BUILD_STATUS.md) · [Нийт сан](../../README.md)

10 бүтэн нэгжийн тайлбар, багшийн жишээ, шийдээгүй ажил бэлтгэгдсэн. Өмнөх PLAN-ийн хамралтыг хадгалсан; бүх runtime лабораторийг ажилласан гэж үзэхгүй. Доорх дарааллаар нэг гол ажлаа сонго.

[Багшийн лаборатори: эх код, команд, хүлээх/бодит гаралт](examples/README.md). Бодит шалгалтын хүрээ ба хийгдээгүй native/live ажлыг [BUILD_STATUS](BUILD_STATUS.md)-оос ялгаж унш.

| Нэгж | Агуулга | Төлөвлөсөн өөрийн бүтээл |
| --- | --- | --- |
| [COMP-01](lessons/COMP-01.md) | Хэл, хөрвүүлэлт, ажиллуулалт | Хэлний зөвшөөрөх/татгалзах 6 оролт, хүлээх утга, pipeline зураг |
| [COMP-02](lessons/COMP-02.md) | Lexing, байрлалтай алдаа | Токенчлол, үл мэдэгдэх тэмдэгтийн мөр/баганын тест |
| [COMP-03](lessons/COMP-03.md) | Grammar, precedence, parsing | Жижиг grammar, recursive-descent parser, буруу хаалтын онош |
| [COMP-04](lessons/COMP-04.md) | AST ба семантикийн шалгалт | Нэр олдохгүй, төрөл зөрөх кейсийг AST-ээс илрүүлэх |
| [COMP-05](lessons/COMP-05.md) | Reference interpreter ба runtime | Тайлбарлагч, scope ба overflow/тоо бодлогын бичмэл дүрэм |
| [COMP-06](lessons/COMP-06.md) | Завсрын дүрслэл, code generation | AST → хязгаарласан IR; interpreter-тай ижил гаралтын тест |
| [COMP-07](lessons/COMP-07.md) | Control flow, function call | Branch/function-ий нэг боломж, аль зам биелэх trace |
| [COMP-08](lessons/COMP-08.md) | Optimization ба утга хадгалах | Нэг жижиг pass, тэнцүү/тэнцүү бусын эсрэг жишээ |
| [COMP-09](lessons/COMP-09.md) | Object, linker, native executable | Тохирсон LLVM орчинд нэг илэрхийллийг object→executable болгосон команд/гаралт; боломжгүй бол энэ шалгуур хүлээгдэнэ |
| [COMP-10](lessons/COMP-10.md) | Нэгдсэн хөрвүүлэгч ба хамгаалалт | Хэлний spec, бүтээл, regression, өөрчилсөн ажил, хожмын дахин тайлбар |

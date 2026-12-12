# COMP · Материалын бэлтгэл

Эх бэлтгэсэн: **2026-11-12**. Хоёр дахь тусдаа редакц/педагогикийн аудит ба бодит fixture шалгалт: **2026-11-13**. **10/10 бүтэн нэгж**, SESSIONS, CHECKPOINT, manifest ба багшийн лаборатори README бэлэн. Материалын төлөв `verified_with_limits`; суралцагчийн эзэмшлийн төлөв биш.

Аудитаар бодит объект → үйлдэл → нэр/тэмдэг, prerequisite, worked example, эсрэг кейс, шийдээгүй өөрчилсөн ажил, үнэлгээний уялдааг тулгав. Эх нээсэн анхны 2026-11-12 огноог хичээлд хадгалсан; дараагийн шалгалтыг түүгээр буцааж огноолоогүй.

2026-11-13-нд багшийн mini_language.py-ийн lexer → parser → interpreter → stack IR/VM → constant folding зам, буруу syntax/name/type/AST/IR болон input хадгалах тестийг бодитоор ажиллуулав. Энэ нь COMP-01–06,08-ийн хязгаарласан арифметик жишээ; source-span static checker, branch/function/native backend-ийг бүрэн хэрэгжүүлээгүй. C/LLVM IR/main эх ба команд бэлэн, native compile/link/runtime acceptance хүлээгдэнэ.

[Багшийн лаборатори](examples/README.md) · [Команд, raw log, coverage ба review-ийн нэгдсэн нотолгоо](../../research-notes/finish-cs-verification.md). Python-ийн өөрийн executable source найман файлд line coverage тус бүр ≥80%; tests ба script runner-ийг denominator-т оруулаагүй. Spawned child доторх coverage автоматаар цугласан гэж үзээгүй. FORM-ийн TLA+ model checking нь Python coverage биш.

Бэлтгэл нь суралцагчийн бие даасан ажил биш. Root PROGRESS болон хувийн READING-д бичилт хийгээгүй. Өмнөх PLAN/SOURCES-ийг түүхэн төлөвлөгөөний эх хэвээр хадгалсан; одоогийн бэлэн байдал ба runtime хүрээг энэ файл, хичээлүүд, дээрх evidence report-оос уншина.

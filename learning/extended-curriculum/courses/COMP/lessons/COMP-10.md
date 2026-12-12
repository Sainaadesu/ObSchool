# COMP-10 · Нэгдсэн хөрвүүлэгч ба хамгаалалт

[Курсийн эхлэл](../README.md) · [Суултууд](../SESSIONS.md) · [Шалгуур](../CHECKPOINT.md) · [Төлөвлөгөө](../PLAN.md)

Материал: 2026-11-12. Энэ нь багшийн бэлтгэсэн хичээл; суралцагчийн хийсэн ажил, эзэмшлийн нотолгоо биш. Төлөвлөсөн 4–6 цаг нь уншлага, өөрийн туршилт, засвар, давтлагын баримжаа; агуулгын дээд хязгаар биш.

## Зорилго ба хэрэгтэй суурь

Энэ нэгжийн дараа **хэлний spec, compiler stages, regression ба өөрчилсөн behavior-ийг нэг бүтээлд хамгаална**. Сууриа шалгах жижиг ажил: өмнөх token/AST/type/IR artifact-аа нэг илэрхийллээр холбож үзүүл. Гацвал яг энэ үйлдлийг жижиг өгөгдлөөр давтаж нөхөөд үндсэн жишээндээ ор.

## Бодит жишээнээс ойлголт байгуулах

Эцсийн бүтээл нь шинээр олон мянган мөр бичих ажил биш. Өмнөх нэгжийн lexer, parser, semantic checker, interpreter, IR generator, VM ба боломжтой native замыг нэг тодорхой гэрээнд холбох ажил. Оролт зөв бол заасан үр дүн, буруу бол зөв шатны байрлалтай онош гарна.

Spec нь grammar, нэр/төрөл, evaluation order, integer policy, scope/function боломж, хориглосон syntax-ийг хамарна. Stage interface-үүдийг тусад нь баривал lexer-ийн token өөрчлөхөд semantic checker хаана нөлөөлснийг харж болно. Бүтээлийн баримт нь гоё pipeline зураг төдий биш, зураг бүрийн бодит artifact-ийг заана.

Regression suite нь өмнө зөв байсан behavior шинэ өөрчлөлтөөр эвдрээгүйг шалгана. Шинэ боломжийг эхлээд унасан тестээр илэрхийлээд хамгийн бага implementation нэмнэ. Шинэ operator нэмэхдээ lexer/parser/type/eval/IR/VM/diagnostics хэдэн шат нөлөөлөхийг урьдчилан жагсаах нь энэ курсийн гол шилжүүлэлт.

## Багшийн алхамчилсан жишээ

Багш өөрийн хэлэнд unary negation нэмэх хүсэлт авсан гэж төсөөлье. `-3*2`-ын grammar precedence, AST Neg(Int3), төрөл Number, eval -3, stack IR NEG гэсэн гэрээг бичнэ. Эхний тест parser татгалзаж RED болно. Шат бүрийг нэмсний дараа result -6 болох GREEN, дараа nested negation ба bad token regression-ийг ажиллуулна.

Гэвч native i64 minimum-ийн negation overflow бодлогогүй бол “бүх зам дууссан” гэж хэлж болохгүй. Бэлтгэл бүрэн тайлбартай ч runtime evidence-ийн хүрээг тусад нь хаах шаардлагатайг энэ edge case харуулна.

## Хязгаар ба түгээмэл алдаа

Coverage өндөр байсан ч semantics-ийн зайлшгүй кейс дутуу байж болно. Generated code, өөрийн code, авсан parser/library-ийг ялга. Native шалгалт pending бол capstone-ийн тэр мөр pending хэвээр; simulation-оор орлуулахгүй.

## Чиглүүлэгтэй дадлага

Өмнөх artifact-уудын traceability хүснэгт хий: requirement→stage→test→бодит output. Lexer/syntax/name/type/runtime/IR алдаанаас тус бүр нэгийг холбо.

**Hint 1:** Өөрчлөлт бүрийн нөлөөлөх интерфейсийг эхлээд тэмдэглэ.

**Hint 2:** Хоёр замын үр дүн таарсан input-уудаас гадна гар тооцоотой нэг oracle хэрэглэ.

Эхлээд өөрийн оролдлогыг хадгалж, дараа нь hint-ийг нэг нэгээр нээ. Багш эхний зөрсөн алхмыг зааж, зөв явсан хэсгийг хэвээр үлдээнэ. Тест эвдэрвэл таамаглал, бодит оролт, ажигласан гаралтыг хамт авч үз.

## Бие даасан өөрчилсөн ажил

Багшийн negation жишээг давтахгүйгээр нэг шинэ operator эсвэл nested scope-ийн дүрэм өөрөө сонго. Spec, RED→GREEN, утга хадгалалт, invalid input, нөлөөлсөн шатууд, native хүрээг хамгаал.

Хариу/гүйцэтгэсэн кодыг энэ хуудас урьдчилан өгөхгүй. Хадгалах санал: `practice/extended-curriculum/COMP/COMP-10/`. Өгөгдөл, дүрэм, өөрийн үр дүн, тайлбар, ашигласан тусламж, шалгаагүй хүрээг тусдаа тэмдэглэ.

## Шалгах ба хожим сэргээх

Өөрийн ажлыг дараах бодит нотолгоогоор шалга: **spec↔implementation↔test mapping, зайлшгүй errors, шинэ өөрчилсөн behavior, ≥80% executable coverage scope болон native pending хил зөв**. [Нэгдсэн рубрик](../../../ASSESSMENT.md)-ийн дөрвөн хэмжээсийг хэрэглэнэ: ≥7/8; арга хэрэглэх ба өөрчилсөн нөхцөлд шилжүүлэх тус бүр 2; зайлшгүй нөхцөлийг оноогоор нөхөхгүй.

Дараагийн суултад тэмдэглэлгүйгээр «шинэ operator нэмэхэд яагаад parser дангаараа хангалтгүй вэ?» гэж тайлбарла. 1–2 долоо хоногийн дараа багш өгөгдөл эсвэл нөхцөлийг дахин өөрчилж шалгана. Одоо эдгээрийг хийсэн гэж бүртгэхгүй.

## Багшийн лабораторийн файлууд

[Эх код, ажиллуулах команд, хүлээх/бодит гаралт ба хязгаар](../examples/README.md)-ыг энэ нэгжийн дараа ашигла. Энэ нь багшийн тусдаа жишээ; дээрх бие даасан өөрчилсөн ажлын бэлэн шийдэл биш. Хавтасны README тухайн код яг аль ойлголтыг хэрэгжүүлсэн, аль нь гар trace эсвэл native шалгалт хүлээж байгааг ялгана.

## Эх, хувилбар, шалгасан хүрээ

- [LLVM Kaleidoscope 1](https://llvm.org/docs/tutorial/MyFirstLanguageFrontend/LangImpl01.html) — 1.1 The Kaleidoscope Language; 1.2 The Lexer. 2026-11-12-нд нээж шалгасан хүрээ: хэлний оролт болон token таних механизмын текст; C++ кодыг ажиллуулаагүй.
- [LLVM Kaleidoscope 2](https://llvm.org/docs/tutorial/MyFirstLanguageFrontend/LangImpl02.html) — 2.2 AST; 2.3 Parser Basics; 2.5 Binary Expression Parsing. 2026-11-12-нд нээж шалгасан хүрээ: мод ба precedence parsing-ийн бүтэц; өөрийн grammar нь доорх сургалтын сонголт.
- [LLVM Kaleidoscope 3](https://llvm.org/docs/tutorial/MyFirstLanguageFrontend/LangImpl03.html) — 3.2 Code Generation Setup; 3.3 Expression Code Generation; 3.4 Function Code Generation. 2026-11-12-нд нээж шалгасан хүрээ: AST→LLVM IR ба named values; манай stack IR нь LLVM IR биш.
- [LLVM Kaleidoscope 8](https://llvm.org/docs/tutorial/MyFirstLanguageFrontend/LangImpl08.html) — 8.2 Choosing a target; 8.3 Emitting Object Code; 8.4 Putting It All Together. 2026-11-12-нд нээж шалгасан хүрээ: target/object/linking-ийн явц; native toolchain-ийг энэ бэлтгэлээр суулгаж ажиллуулаагүй.

Эхийн санааг дээрх зохиомол кейс, өөрийн тооцоо/trace-ээр тайлбарласан; эхийн бүтэн хичээл, бодлогын шийдлийг хуулбарлаагүй. 2026-11-13-нд багшийн mini_language.py-ийн lexer → parser → interpreter → stack IR/VM → constant folding зам, буруу syntax/name/type/AST/IR болон input хадгалах тестийг бодитоор ажиллуулав. Энэ нь COMP-01–06,08-ийн хязгаарласан арифметик жишээ; source-span static checker, branch/function/native backend-ийг бүрэн хэрэгжүүлээгүй. C/LLVM IR/main эх ба команд бэлэн, native compile/link/runtime acceptance хүлээгдэнэ.

Дараагийн алхам: энэ нэгжийн гаралтаа хадгалаад [Курсийн төгсгөлийн шалгуур](../CHECKPOINT.md).

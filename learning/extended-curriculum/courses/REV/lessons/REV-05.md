# REV-05 · Control flow ба decompiler

[Курсийн эхлэл](../README.md) · [Суултууд](../SESSIONS.md) · [Шалгуур](../CHECKPOINT.md) · [Төлөвлөгөө](../PLAN.md)

Материал: 2026-11-12. Энэ нь багшийн бэлтгэсэн хичээл; суралцагчийн хийсэн ажил, эзэмшлийн нотолгоо биш. Төлөвлөсөн 4–6 цаг нь уншлага, өөрийн туршилт, засвар, давтлагын баримжаа; агуулгын дээд хязгаар биш.

## Зорилго ба хэрэгтэй суурь

Энэ нэгжийн дараа **control-flow graph,decompiler inference ба source утгыг тусгаарлан шинжилнэ**. Сууриа шалгах жижиг ажил: if-ийн true/false2 замыг графаар зур. Гацвал яг энэ үйлдлийг жижиг өгөгдлөөр давтаж нөхөөд үндсэн жишээндээ ор.

## Бодит жишээнээс ойлголт байгуулах

Function-д if/loop байвал instruction list-ээс аль зам дараа ажиллахыг харах шаардлагатай. Basic block нь дундаа branch орохгүй шулуун хэсэг,control-flow graph-ийн edge нь боломжит шилжилт. Function call graph нь өөр function рүү дуудсан холбоос;CFG-тэй ижил зураг биш.

Decompiler нь instruction-уудаас өндөр түвшний C-төстэй текст сэргээх оролдлого. Түүний variable name,type,loop structure нь inferred байж болно. Optimizer source-ийн if-ийг conditional move болгосон эсвэл loop-ийг unroll хийсэн байж болно. Иймд decompiled text эх source-ийн яг хувилбар биш.

Ажигласан instruction/branch target нь evidence;“энэ нь password check” гэх semantic нэр hypothesis. Өөрийн source-той тулгаад wrong inference-ийн нэг кейсийг илрүүл. Type өөрчилж харах нь analysis workspace-д тайлбарыг өөрчилж болох ч file byte өөрчилсөн эсэхийг тусад нь тэмдэглэ.

## Багшийн алхамчилсан жишээ

Багш source n<0 бол0,бусад үед2n+1 гэж авна. CFG entry compare→negative:return0 эсвэл positive:compute→return. Decompiler int гэж таасан ч source unsigned байвал negative branch-ийн тайлбар буруу байж болно. n=0xFFFFFFFF boundary-г signed−1 эсвэл unsigned4294967295 гэж хоёр өөр унших нь энэ inference-г ялгана. Энэ нь owned illustration;actual Ghidra output хараагүй.

## Хязгаар ба түгээмэл алдаа

Graph гоё харагдлаа гээд бүх indirect branch/call шийдэгдсэн гэж болохгүй. Stripped symbols source name сэргээхгүй. Automated analysis-ийн warning/unknown-ийг хадгал.

## Чиглүүлэгтэй дадлага

Нэг if ба нэг loop source-ийн CFG зур. Observation,inference,source-confirmed гэсэн3 баганаар нэг function-ийн тайлбар гарга.

**Hint 1:** Branch condition-ийн signed/unsigned mnemonic-ийг тулга.

**Hint 2:** Decompiler variable нэрийг эх зохиогчийн нэр гэж бүү ишил.

Эхлээд өөрийн оролдлогыг хадгалж, дараа нь hint-ийг нэг нэгээр нээ. Багш эхний зөрсөн алхмыг зааж, зөв явсан хэсгийг хэвээр үлдээнэ. Тест эвдэрвэл таамаглал, бодит оролт, ажигласан гаралтыг хамт авч үз.

## Бие даасан өөрчилсөн ажил

Signedness эсвэл optimized conditional move-тэй өөр case сонго. Type/name inference буруу байж болох counterexample болон ялгах input-ийг өг.

Хариу/гүйцэтгэсэн кодыг энэ хуудас урьдчилан өгөхгүй. Хадгалах санал: `practice/extended-curriculum/REV/REV-05/`. Өгөгдөл, дүрэм, өөрийн үр дүн, тайлбар, ашигласан тусламж, шалгаагүй хүрээг тусдаа тэмдэглэ.

## Шалгах ба хожим сэргээх

Өөрийн ажлыг дараах бодит нотолгоогоор шалга: **CFG/callgraph distinction,source↔instruction mapping,inferred type/name uncertainty,wrong inference counterexample**. [Нэгдсэн рубрик](../../../ASSESSMENT.md)-ийн дөрвөн хэмжээсийг хэрэглэнэ: ≥7/8; арга хэрэглэх ба өөрчилсөн нөхцөлд шилжүүлэх тус бүр 2; зайлшгүй нөхцөлийг оноогоор нөхөхгүй.

Дараагийн суултад тэмдэглэлгүйгээр «decompiled C яагаад эх C-ийн яг хувилбар биш вэ?» гэж тайлбарла. 1–2 долоо хоногийн дараа багш өгөгдөл эсвэл нөхцөлийг дахин өөрчилж шалгана. Одоо эдгээрийг хийсэн гэж бүртгэхгүй.

## Багшийн лабораторийн файлууд

[Эх код, ажиллуулах команд, хүлээх/бодит гаралт ба хязгаар](../examples/README.md)-ыг энэ нэгжийн дараа ашигла. Энэ нь багшийн тусдаа жишээ; дээрх бие даасан өөрчилсөн ажлын бэлэн шийдэл биш. Хавтасны README тухайн код яг аль ойлголтыг хэрэгжүүлсэн, аль нь гар trace эсвэл native шалгалт хүлээж байгааг ялгана.

## Эх, хувилбар, шалгасан хүрээ

- [Microsoft PE Format](https://learn.microsoft.com/en-us/windows/win32/debug/pe-format) — General Concepts;MS-DOS Stub;Signature;COFF File Header;Section Table. 2026-11-12-нд нээж шалгасан хүрээ: file offset/RVA/VA ба header layout;format-ийн бүх хувилбарын complete parser биш.
- [Microsoft x64 Calling Convention](https://learn.microsoft.com/en-us/cpp/build/x64-calling-convention?view=msvc-170) — Calling convention defaults;Parameter passing;Return values. 2026-11-12-нд нээж шалгасан хүрээ: Windows x64 integer argument/return registers,shadow space;өөр ABI-д шилжүүлэхгүй.
- [Ghidra Introduction Student Guide](https://ghidra.re/ghidra_docs/GhidraClass/Beginner/Introduction_to_Ghidra_Student_Guide.html) — Listing;Decompiler;Symbol Table;Function Graph. 2026-11-12-нд нээж шалгасан хүрээ: address/bytes/instruction/function interface;Ghidra native UI ажиллуулаагүй.

Эхийн санааг дээрх зохиомол кейс, өөрийн тооцоо/trace-ээр тайлбарласан; эхийн бүтэн хичээл, бодлогын шийдлийг хуулбарлаагүй. 2026-11-13-нд өөрийн version/length/UTF-8 format-ийн read-only parser, malformed/bounds/invalid UTF-8/trailing byte болон partial/coalesced frame-ийн тестийг бодитоор ажиллуулав. Ө/Ү/О/У кодлолын ялгаа шалгасан; font rendering QA биш. Native C эх ба compile/debug/inspection protocol бэлэн; actual native build, debugger, Ghidra UI acceptance хүлээгдэнэ.

Дараагийн алхам: энэ нэгжийн гаралтаа хадгалаад [REV-06](REV-06.md).

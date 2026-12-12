# REV-04 · Instruction, register, stack, calling convention

[Курсийн эхлэл](../README.md) · [Суултууд](../SESSIONS.md) · [Шалгуур](../CHECKPOINT.md) · [Төлөвлөгөө](../PLAN.md)

Материал: 2026-11-12. Энэ нь багшийн бэлтгэсэн хичээл; суралцагчийн хийсэн ажил, эзэмшлийн нотолгоо биш. Төлөвлөсөн 4–6 цаг нь уншлага, өөрийн туршилт, засвар, давтлагын баримжаа; агуулгын дээд хязгаар биш.

## Зорилго ба хэрэгтэй суурь

Энэ нэгжийн дараа **жижиг function-ийн instruction/register/return trace-ийг тодорхой ABI-д холбоно**. Сууриа шалгах жижиг ажил: function argument ба return value-г C source дээр ялга. Гацвал яг энэ үйлдлийг жижиг өгөгдлөөр давтаж нөхөөд үндсэн жишээндээ ор.

## Бодит жишээнээс ойлголт байгуулах

Өөрийн C function `int addfee(int n){return n*2+1;}` гэж авъя. Source-ийн нэг мөр compiler-оор хэд хэдэн instruction эсвэл нэг нийлмэл addressing instruction болж болно. Disassembly нь machine byte-ийг architecture-ийн instruction болгон тайлсан дүрслэл.

Windows x64 integer argument-ийн эхнийх RCX/ECX,return RAX/EAX-д байж болно. Register нь CPU-ийн жижиг хадгалалт;ECX нь RCX-ийн доод32 бит view. Stack нь call/return,local/spilled values,ABI-ийн reserved space-тэй холбоотой. Calling convention нь caller/callee аль register хадгалах,argument/return хаана байх гэрээ.

Ижил C source Linux SystemV ABI-д өөр register ашиглаж болно. Architecture/ABI/compiler/options-гүй instruction trace дутуу. Listing-д address,bytes,mnemonic,operands-ийг тусдаа унш. Source variable нэр optimized build-д байхгүй байж болох тул inferred name-г observation биш hypothesis гэж шошголно.

## Багшийн алхамчилсан жишээ

Багшийн гараар зохиосон x64illustration `mov eax,ecx; add eax,eax; add eax,1; ret`. Input n4→ECX4;EAX4→8→9;return9. Энэ нь actual compiler output гэж үзэхгүй,mechanism тайлбарлах instruction sequence. Native build гарах үед actual listing өөр байж болно:LEA нэг instruction-ээр2n+1 гаргаж болно. Actual/source correspondence-ийг байт/адресстай нь тулгана.

## Хязгаар ба түгээмэл алдаа

Энэ машинд clang/llc/cl/gcc Get-Command-оор олдоогүй;native compile/disassembly run pending. Unknown binary-г ажиллуулахгүй. Overflow behavior-ийг32 bit int assumption-тай шалга.

## Чиглүүлэгтэй дадлага

Teacher addfee-ийн n3/n0 trace-ийг register column-оор зур. Caller/callee/return address-ийн үүргийг тайлбарла.

**Hint 1:** Register нэрийг source variable-ийн тогтвортой нэр гэж үзэхгүй.

**Hint 2:** ABI-г өөр OS-ийн tutorial-оос чимээгүй авч болохгүй.

Эхлээд өөрийн оролдлогыг хадгалж, дараа нь hint-ийг нэг нэгээр нээ. Багш эхний зөрсөн алхмыг зааж, зөв явсан хэсгийг хэвээр үлдээнэ. Тест эвдэрвэл таамаглал, бодит оролт, ажигласан гаралтыг хамт авч үз.

## Бие даасан өөрчилсөн ажил

Хоёр argument-тай өөр arithmetic function сонго. Өөрийн toolchain байвал source→listing trace;байхгүй бол labeled handtrace ба exact pending command/report гарга.

Хариу/гүйцэтгэсэн кодыг энэ хуудас урьдчилан өгөхгүй. Хадгалах санал: `practice/extended-curriculum/REV/REV-04/`. Өгөгдөл, дүрэм, өөрийн үр дүн, тайлбар, ашигласан тусламж, шалгаагүй хүрээг тусдаа тэмдэглэ.

## Шалгах ба хожим сэргээх

Өөрийн ажлыг дараах бодит нотолгоогоор шалга: **owned source,architecture/ABI,argument/register/return mapping,actual vs illustration,number/overflow limits ил**. [Нэгдсэн рубрик](../../../ASSESSMENT.md)-ийн дөрвөн хэмжээсийг хэрэглэнэ: ≥7/8; арга хэрэглэх ба өөрчилсөн нөхцөлд шилжүүлэх тус бүр 2; зайлшгүй нөхцөлийг оноогоор нөхөхгүй.

Дараагийн суултад тэмдэглэлгүйгээр «ижил C function яагаад өөр ABI-д өөр register хэрэглэж болох вэ?» гэж тайлбарла. 1–2 долоо хоногийн дараа багш өгөгдөл эсвэл нөхцөлийг дахин өөрчилж шалгана. Одоо эдгээрийг хийсэн гэж бүртгэхгүй.

## Багшийн лабораторийн файлууд

[Эх код, ажиллуулах команд, хүлээх/бодит гаралт ба хязгаар](../examples/README.md)-ыг энэ нэгжийн дараа ашигла. Энэ нь багшийн тусдаа жишээ; дээрх бие даасан өөрчилсөн ажлын бэлэн шийдэл биш. Хавтасны README тухайн код яг аль ойлголтыг хэрэгжүүлсэн, аль нь гар trace эсвэл native шалгалт хүлээж байгааг ялгана.

## Эх, хувилбар, шалгасан хүрээ

- [Microsoft x64 Calling Convention](https://learn.microsoft.com/en-us/cpp/build/x64-calling-convention?view=msvc-170) — Calling convention defaults;Parameter passing;Return values. 2026-11-12-нд нээж шалгасан хүрээ: Windows x64 integer argument/return registers,shadow space;өөр ABI-д шилжүүлэхгүй.
- [Ghidra Introduction Student Guide](https://ghidra.re/ghidra_docs/GhidraClass/Beginner/Introduction_to_Ghidra_Student_Guide.html) — Listing;Decompiler;Symbol Table;Function Graph. 2026-11-12-нд нээж шалгасан хүрээ: address/bytes/instruction/function interface;Ghidra native UI ажиллуулаагүй.

Эхийн санааг дээрх зохиомол кейс, өөрийн тооцоо/trace-ээр тайлбарласан; эхийн бүтэн хичээл, бодлогын шийдлийг хуулбарлаагүй. 2026-11-13-нд өөрийн version/length/UTF-8 format-ийн read-only parser, malformed/bounds/invalid UTF-8/trailing byte болон partial/coalesced frame-ийн тестийг бодитоор ажиллуулав. Ө/Ү/О/У кодлолын ялгаа шалгасан; font rendering QA биш. Native C эх ба compile/debug/inspection protocol бэлэн; actual native build, debugger, Ghidra UI acceptance хүлээгдэнэ.

Дараагийн алхам: энэ нэгжийн гаралтаа хадгалаад [REV-05](REV-05.md).

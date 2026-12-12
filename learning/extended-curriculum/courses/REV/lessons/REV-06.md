# REV-06 · Dynamic observation ба optimized code

[Курсийн эхлэл](../README.md) · [Суултууд](../SESSIONS.md) · [Шалгуур](../CHECKPOINT.md) · [Төлөвлөгөө](../PLAN.md)

Материал: 2026-11-12. Энэ нь багшийн бэлтгэсэн хичээл; суралцагчийн хийсэн ажил, эзэмшлийн нотолгоо биш. Төлөвлөсөн 4–6 цаг нь уншлага, өөрийн туршилт, засвар, давтлагын баримжаа; агуулгын дээд хязгаар биш.

## Зорилго ба хэрэгтэй суурь

Энэ нэгжийн дараа **өөрийн binary-ийн static hypothesis-г breakpoint/input-аар шалгах protocol боловсруулна**. Сууриа шалгах жижиг ажил: нэг function-д input өөрчилбөл ямар register/branch өөрчлөгдөхийг таамагла. Гацвал яг энэ үйлдлийг жижиг өгөгдлөөр давтаж нөхөөд үндсэн жишээндээ ор.

## Бодит жишээнээс ойлголт байгуулах

Static analysis file-ийн байт/instruction-ийг ажиллуулахгүй шинжилнэ. Dynamic observation нь controlled process ажиллаж байх үеийн register/memory/branch/result-ийг харна. Хоёр арга өөр evidence өгнө. Dynamic run нэг замыг ажигласан нь бүх замыг хамарсан гэсэн үг биш.

Зөвхөн өөрийн source-оос build хийсэн,hash/command/options нь мэдэгдэх binary дээр breakpoint тавина. Entry эсвэл function дээр зогсож input,argument register,branch condition,return-ийг тэмдэглэ. Debug ба release хоёр build-ийн source ижил ч optimization/options өөр байж болно;аль artifact-ийг нээсэн,аль process-ийг debug хийснээ hash-аар тулга.

Optimized build-д local variable алга болох,inline call,unrolled loop,line mapping дутуу болох нь заавал bug биш. Source-level нэг алхам machine-level хэдэн instruction болохыг тулга. Tool version/environment/source/build metadata-гүй screenshot runtime evidence-д хангалтгүй.

## Багшийн алхамчилсан жишээ

Багш addfee(4)→9,addfee(0)→1 гэж oracle бичнэ. Debug build-д local intermediate харагдаж болох бол release-д2n+1 нэг instruction-д нугарсан байж болно. Breakpoint function entry→argument register→return register гэж observed trace хадгална. “Ийм байж болно” гэсэн өгүүлбэр нь actual run биш;энэ машинд native toolchain илрээгүй тул expected protocol хэвээр.

## Хязгаар ба түгээмэл алдаа

Native compile/debug/Ghidra UI энэ бэлтгэлд ажиллуулаагүй. Unknown executable ажиллуулах/хамгаалалт тойрох даалгавар биш. One-run output нь race/undefined behavior үгүйг батлахгүй.

## Чиглүүлэгтэй дадлага

Debug/release build metadata хүснэгт,2 input oracle,3breakpoint observation point бүхий rehearsal plan бич.

**Hint 1:** Process file hash-ийг source build output hash-тай тулга.

**Hint 2:** Optimization variable-г арилгасан бол дутуу evidence гэж шошголж machine state-г ашигла.

Эхлээд өөрийн оролдлогыг хадгалж, дараа нь hint-ийг нэг нэгээр нээ. Багш эхний зөрсөн алхмыг зааж, зөв явсан хэсгийг хэвээр үлдээнэ. Тест эвдэрвэл таамаглал, бодит оролт, ажигласан гаралтыг хамт авч үз.

## Бие даасан өөрчилсөн ажил

Branch boundary эсвэл functioninline requirement сонго. Actual toolchain байвал run;байхгүй бол source/commands/expected observations/pending acceptance-ийг concrete хадгал.

Хариу/гүйцэтгэсэн кодыг энэ хуудас урьдчилан өгөхгүй. Хадгалах санал: `practice/extended-curriculum/REV/REV-06/`. Өгөгдөл, дүрэм, өөрийн үр дүн, тайлбар, ашигласан тусламж, шалгаагүй хүрээг тусдаа тэмдэглэ.

## Шалгах ба хожим сэргээх

Өөрийн ажлыг дараах бодит нотолгоогоор шалга: **controlled owned binary,build/hash/version,input/breakpoint protocol,debug/release/source gap,actual/pending distinction**. [Нэгдсэн рубрик](../../../ASSESSMENT.md)-ийн дөрвөн хэмжээсийг хэрэглэнэ: ≥7/8; арга хэрэглэх ба өөрчилсөн нөхцөлд шилжүүлэх тус бүр 2; зайлшгүй нөхцөлийг оноогоор нөхөхгүй.

Дараагийн суултад тэмдэглэлгүйгээр «optimized build-д variable алга болох нь яагаад заавал bug биш вэ?» гэж тайлбарла. 1–2 долоо хоногийн дараа багш өгөгдөл эсвэл нөхцөлийг дахин өөрчилж шалгана. Одоо эдгээрийг хийсэн гэж бүртгэхгүй.

## Багшийн лабораторийн файлууд

[Эх код, ажиллуулах команд, хүлээх/бодит гаралт ба хязгаар](../examples/README.md)-ыг энэ нэгжийн дараа ашигла. Энэ нь багшийн тусдаа жишээ; дээрх бие даасан өөрчилсөн ажлын бэлэн шийдэл биш. Хавтасны README тухайн код яг аль ойлголтыг хэрэгжүүлсэн, аль нь гар trace эсвэл native шалгалт хүлээж байгааг ялгана.

## Эх, хувилбар, шалгасан хүрээ

- [Microsoft x64 Calling Convention](https://learn.microsoft.com/en-us/cpp/build/x64-calling-convention?view=msvc-170) — Calling convention defaults;Parameter passing;Return values. 2026-11-12-нд нээж шалгасан хүрээ: Windows x64 integer argument/return registers,shadow space;өөр ABI-д шилжүүлэхгүй.
- [Ghidra Introduction Student Guide](https://ghidra.re/ghidra_docs/GhidraClass/Beginner/Introduction_to_Ghidra_Student_Guide.html) — Listing;Decompiler;Symbol Table;Function Graph. 2026-11-12-нд нээж шалгасан хүрээ: address/bytes/instruction/function interface;Ghidra native UI ажиллуулаагүй.

Эхийн санааг дээрх зохиомол кейс, өөрийн тооцоо/trace-ээр тайлбарласан; эхийн бүтэн хичээл, бодлогын шийдлийг хуулбарлаагүй. 2026-11-13-нд өөрийн version/length/UTF-8 format-ийн read-only parser, malformed/bounds/invalid UTF-8/trailing byte болон partial/coalesced frame-ийн тестийг бодитоор ажиллуулав. Ө/Ү/О/У кодлолын ялгаа шалгасан; font rendering QA биш. Native C эх ба compile/debug/inspection protocol бэлэн; actual native build, debugger, Ghidra UI acceptance хүлээгдэнэ.

Дараагийн алхам: энэ нэгжийн гаралтаа хадгалаад [REV-07](REV-07.md).

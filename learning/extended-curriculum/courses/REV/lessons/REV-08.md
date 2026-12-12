# REV-08 · Шинжилгээний бүтээл ба хамгаалалт

[Курсийн эхлэл](../README.md) · [Суултууд](../SESSIONS.md) · [Шалгуур](../CHECKPOINT.md) · [Төлөвлөгөө](../PLAN.md)

Материал: 2026-11-12. Энэ нь багшийн бэлтгэсэн хичээл; суралцагчийн хийсэн ажил, эзэмшлийн нотолгоо биш. Төлөвлөсөн 4–6 цаг нь уншлага, өөрийн туршилт, засвар, давтлагын баримжаа; агуулгын дээд хязгаар биш.

## Зорилго ба хэрэгтэй суурь

Энэ нэгжийн дараа **эрхтэй fixture-ийн spec/parser/trace/evidence ба шинэ revision-ийн шинжилгээг хамгаална**. Сууриа шалгах жижиг ажил: ажигласан байт,таамагласан field,source-confirmed semantics гурвыг ялга. Гацвал яг энэ үйлдлийг жижиг өгөгдлөөр давтаж нөхөөд үндсэн жишээндээ ор.

## Бодит жишээнээс ойлголт байгуулах

Эцсийн dossier нь шинжилсэн artifact-ийн гарал/эрх/hash,tool/version,byte map,spec hypothesis,ялгах input,parser tests,controlflow/static/dynamic evidence болон тодорхойгүй хэсгүүдтэй байна. Бүтэн source сэргээсэн мэт claim хийх шаардлагагүй;үндэслэлтэй “одоогоор мэдэхгүй” дүгнэлт зөв байж болно.

Шинэ format revision эсвэл stripped-symbol fixture ирэхэд хуучин parser/semantic inference-ийн аль нь хүчинтэй үлдэхийг шалгана. Header magic ижил байлаа ч field layout өөрчлөгдөж болно. Version gate,strict bounds,unknown field policy-г шинэчил;хуучин evidence-г шинэ artifact-ийн evidence мэт хуулж болохгүй.

Read-only tool нь эхийг өөрчлөхгүйг hash before/after-аар тулга. Үр дүнгээ byte observation,interpretation,actual runtime гэж тусдаа тэмдэглэ. Native toolchain/debugger боломжгүй бол complete source/commands/protocol бэлэн байж болно ч actual native acceptance pending хэвээр.

## Багшийн алхамчилсан жишээ

Багш revision1length16 bit-ийг revision2length32 bit болгожээ. Хуучин parser эхний2 byte-г length гэж уншаад payload offset буруу болно. Version byte-г шалгаж v2unsupported гэж эрт татгалзах нь чимээгүй буруу текстээс зөв. Шинэ parser contract-д4 byte length,max bound,truncation tests нэмээд owned fixture-ээр тулгана. Stripped symbol-д function нэр алга болсон ч register/controlflow evidence хэвээр байж болно.

## Хязгаар ба түгээмэл алдаа

Format parser pass нь executable safety/correctness guarantee биш. Decompiler inference ба actual source ялгаа үлдэнэ. Local fixture-ийн үр дүнг бүх binary/protocol-д ерөнхийлөхгүй.

## Чиглүүлэгтэй дадлага

Artifact→observation→hypothesis→test→conclusion хүснэгт хий. Unknown хэсэг бүрд next discriminating input эсвэл needed tool нэрлэ.

**Hint 1:** Hash/version өөрчлөгдвөл report-ийн source identity-г шинэчил.

**Hint 2:** Unknown-ийг таамгаар дүүргэхээс ил hypothesis гэж бич.

Эхлээд өөрийн оролдлогыг хадгалж, дараа нь hint-ийг нэг нэгээр нээ. Багш эхний зөрсөн алхмыг зааж, зөв явсан хэсгийг хэвээр үлдээнэ. Тест эвдэрвэл таамаглал, бодит оролт, ажигласан гаралтыг хамт авч үз.

## Бие даасан өөрчилсөн ажил

Багшийн length өөрчлөлтөөс өөр revision эсвэл stripped-symbol case сонго. Read-only tool,malformed tests,new inference,actual/pending runtime ба laterrecall-тай хамгаал.

Хариу/гүйцэтгэсэн кодыг энэ хуудас урьдчилан өгөхгүй. Хадгалах санал: `practice/extended-curriculum/REV/REV-08/`. Өгөгдөл, дүрэм, өөрийн үр дүн, тайлбар, ашигласан тусламж, шалгаагүй хүрээг тусдаа тэмдэглэ.

## Шалгах ба хожим сэргээх

Өөрийн ажлыг дараах бодит нотолгоогоор шалга: **authorized provenance/hash,read-only parser/spec/tests,evidence vs inference,new revision,static/native limits ба transfer artifact**. [Нэгдсэн рубрик](../../../ASSESSMENT.md)-ийн дөрвөн хэмжээсийг хэрэглэнэ: ≥7/8; арга хэрэглэх ба өөрчилсөн нөхцөлд шилжүүлэх тус бүр 2; зайлшгүй нөхцөлийг оноогоор нөхөхгүй.

Дараагийн суултад тэмдэглэлгүйгээр «version gate яагаад magic header-ээс илүү чухал байж болох вэ?» гэж тайлбарла. 1–2 долоо хоногийн дараа багш өгөгдөл эсвэл нөхцөлийг дахин өөрчилж шалгана. Одоо эдгээрийг хийсэн гэж бүртгэхгүй.

## Багшийн лабораторийн файлууд

[Эх код, ажиллуулах команд, хүлээх/бодит гаралт ба хязгаар](../examples/README.md)-ыг энэ нэгжийн дараа ашигла. Энэ нь багшийн тусдаа жишээ; дээрх бие даасан өөрчилсөн ажлын бэлэн шийдэл биш. Хавтасны README тухайн код яг аль ойлголтыг хэрэгжүүлсэн, аль нь гар trace эсвэл native шалгалт хүлээж байгааг ялгана.

## Эх, хувилбар, шалгасан хүрээ

- [Python3.14 struct](https://docs.python.org/3.14/library/struct.html) — Byte Order,Size,and Alignment;unpack_from;error. 2026-11-12-нд нээж шалгасан хүрээ: explicit endian/boundary contract; native alignment default-ийг ялгасан.
- [Python3.14 Unicode HOWTO](https://docs.python.org/3.14/howto/unicode.html) — Definitions;Encodings;Python’s Unicode Support. 2026-11-12-нд нээж шалгасан хүрээ: codepoint/byte/UTF8-ийн ялгаа; display/font audit биш.
- [Microsoft PE Format](https://learn.microsoft.com/en-us/windows/win32/debug/pe-format) — General Concepts;MS-DOS Stub;Signature;COFF File Header;Section Table. 2026-11-12-нд нээж шалгасан хүрээ: file offset/RVA/VA ба header layout;format-ийн бүх хувилбарын complete parser биш.
- [Microsoft x64 Calling Convention](https://learn.microsoft.com/en-us/cpp/build/x64-calling-convention?view=msvc-170) — Calling convention defaults;Parameter passing;Return values. 2026-11-12-нд нээж шалгасан хүрээ: Windows x64 integer argument/return registers,shadow space;өөр ABI-д шилжүүлэхгүй.
- [Ghidra Introduction Student Guide](https://ghidra.re/ghidra_docs/GhidraClass/Beginner/Introduction_to_Ghidra_Student_Guide.html) — Listing;Decompiler;Symbol Table;Function Graph. 2026-11-12-нд нээж шалгасан хүрээ: address/bytes/instruction/function interface;Ghidra native UI ажиллуулаагүй.

Эхийн санааг дээрх зохиомол кейс, өөрийн тооцоо/trace-ээр тайлбарласан; эхийн бүтэн хичээл, бодлогын шийдлийг хуулбарлаагүй. 2026-11-13-нд өөрийн version/length/UTF-8 format-ийн read-only parser, malformed/bounds/invalid UTF-8/trailing byte болон partial/coalesced frame-ийн тестийг бодитоор ажиллуулав. Ө/Ү/О/У кодлолын ялгаа шалгасан; font rendering QA биш. Native C эх ба compile/debug/inspection protocol бэлэн; actual native build, debugger, Ghidra UI acceptance хүлээгдэнэ.

Дараагийн алхам: энэ нэгжийн гаралтаа хадгалаад [Курсийн төгсгөлийн шалгуур](../CHECKPOINT.md).

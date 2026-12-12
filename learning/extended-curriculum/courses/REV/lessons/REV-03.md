# REV-03 · Executable format, section, import/symbol

[Курсийн эхлэл](../README.md) · [Суултууд](../SESSIONS.md) · [Шалгуур](../CHECKPOINT.md) · [Төлөвлөгөө](../PLAN.md)

Материал: 2026-11-12. Энэ нь багшийн бэлтгэсэн хичээл; суралцагчийн хийсэн ажил, эзэмшлийн нотолгоо биш. Төлөвлөсөн 4–6 цаг нь уншлага, өөрийн туршилт, засвар, давтлагын баримжаа; агуулгын дээд хязгаар биш.

## Зорилго ба хэрэгтэй суурь

Энэ нэгжийн дараа **PE header/section map дээр file offset,RVA,VA-г тооцож ялгана**. Сууриа шалгах жижиг ажил: файл дахь byte байршил ба process memory address өөр гэдгийг зур. Гацвал яг энэ үйлдлийг жижиг өгөгдлөөр давтаж нөхөөд үндсэн жишээндээ ор.

## Бодит жишээнээс ойлголт байгуулах

Executable файлын байтууд loader-оор memory-д өөр layout-тай байрлаж болно. File offset нь disk file-ийн эхнээс,RVA нь loaded image base-ээс,VA нь process-ийн бодит address. Эдгээрийг ижил тоо мэт ашиглавал буруу byte уншина.

PE format-д DOS header-ийн e_lfanew field PE signature-ийн file offset-ийг заана. Signature-ийн дараа COFF header,optional header,section table орно. Section нь raw file position,size болон memory virtual position/size-тэй. Import/symbol мэдээлэл нь function-ийн нэр эсвэл external dependency-ийг өгөх боловч source code-ийг бүхлээр хадгалдаггүй.

File offset↔RVA хөрвүүлэлтийг зөв section дотор,raw bytes байгаа хүрээнд л хийнэ. Virtual zero-filled tail-д disk byte байхгүй байж болно. PE header танигдсан нь бүтэн файл зөв/аюулгүй/ажиллах баталгаа биш. Parsing read-only;өөрийн generated fixture эсвэл шинжлэх эрхтэй file л хэрэглэнэ.

## Багшийн алхамчилсан жишээ

Багшийн section raw start0x400,RVA start0x1000,raw size0x200,image base0x140000000. RVA0x1080-ийн delta0x80,file offset0x480,VA0x140001080. Raw хүрээнээс гадна RVA0x1300 өгвөл энэ section-ийн disk mapping гэж шууд тооцож болохгүй. Section-ийн virtual size том байсан ч raw size-ийн хязгаарыг давж file уншихгүй.

## Хязгаар ба түгээмэл алдаа

ASLR actual base-ийг preferred base-ээс өөрчилж болно. ObjectCOFF-д RVA утга өөр хүрээтэй. Debug/release/32/64 bit header ялгааг actual file metadata-тай тулга.

## Чиглүүлэгтэй дадлага

Synthetic section map дээр3RVA-г file offset/VA болгон хувирга;нэгийг raw bound-оос гадна байхаар сонго.

**Hint 1:** Эхлээд RVA аль section-д хамаарахыг шалга.

**Hint 2:** Image base нэмэх нь file offset гаргах үйлдэл биш.

Эхлээд өөрийн оролдлогыг хадгалж, дараа нь hint-ийг нэг нэгээр нээ. Багш эхний зөрсөн алхмыг зааж, зөв явсан хэсгийг хэвээр үлдээнэ. Тест эвдэрвэл таамаглал, бодит оролт, ажигласан гаралтыг хамт авч үз.

## Бие даасан өөрчилсөн ажил

Хоёр section болон virtual-only tail-тай өөр map зохио. Header boundary/unknown machine/invalid pointer кейсийн read-only parser contract гарга.

Хариу/гүйцэтгэсэн кодыг энэ хуудас урьдчилан өгөхгүй. Хадгалах санал: `practice/extended-curriculum/REV/REV-03/`. Өгөгдөл, дүрэм, өөрийн үр дүн, тайлбар, ашигласан тусламж, шалгаагүй хүрээг тусдаа тэмдэглэ.

## Шалгах ба хожим сэргээх

Өөрийн ажлыг дараах бодит нотолгоогоор шалга: **e_lfanew/header/section map,offset/RVA/VA formula,bounds/virtual tail,architecture/source authorization ил**. [Нэгдсэн рубрик](../../../ASSESSMENT.md)-ийн дөрвөн хэмжээсийг хэрэглэнэ: ≥7/8; арга хэрэглэх ба өөрчилсөн нөхцөлд шилжүүлэх тус бүр 2; зайлшгүй нөхцөлийг оноогоор нөхөхгүй.

Дараагийн суултад тэмдэглэлгүйгээр «RVA дээр image base нэмэхэд file offset яагаад гарахгүй вэ?» гэж тайлбарла. 1–2 долоо хоногийн дараа багш өгөгдөл эсвэл нөхцөлийг дахин өөрчилж шалгана. Одоо эдгээрийг хийсэн гэж бүртгэхгүй.

## Багшийн лабораторийн файлууд

[Эх код, ажиллуулах команд, хүлээх/бодит гаралт ба хязгаар](../examples/README.md)-ыг энэ нэгжийн дараа ашигла. Энэ нь багшийн тусдаа жишээ; дээрх бие даасан өөрчилсөн ажлын бэлэн шийдэл биш. Хавтасны README тухайн код яг аль ойлголтыг хэрэгжүүлсэн, аль нь гар trace эсвэл native шалгалт хүлээж байгааг ялгана.

## Эх, хувилбар, шалгасан хүрээ

- [Microsoft PE Format](https://learn.microsoft.com/en-us/windows/win32/debug/pe-format) — General Concepts;MS-DOS Stub;Signature;COFF File Header;Section Table. 2026-11-12-нд нээж шалгасан хүрээ: file offset/RVA/VA ба header layout;format-ийн бүх хувилбарын complete parser биш.

Эхийн санааг дээрх зохиомол кейс, өөрийн тооцоо/trace-ээр тайлбарласан; эхийн бүтэн хичээл, бодлогын шийдлийг хуулбарлаагүй. 2026-11-13-нд өөрийн version/length/UTF-8 format-ийн read-only parser, malformed/bounds/invalid UTF-8/trailing byte болон partial/coalesced frame-ийн тестийг бодитоор ажиллуулав. Ө/Ү/О/У кодлолын ялгаа шалгасан; font rendering QA биш. Native C эх ба compile/debug/inspection protocol бэлэн; actual native build, debugger, Ghidra UI acceptance хүлээгдэнэ.

Дараагийн алхам: энэ нэгжийн гаралтаа хадгалаад [REV-04](REV-04.md).

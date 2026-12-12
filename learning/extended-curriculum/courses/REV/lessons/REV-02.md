# REV-02 · File layout ба parser

[Курсийн эхлэл](../README.md) · [Суултууд](../SESSIONS.md) · [Шалгуур](../CHECKPOINT.md) · [Төлөвлөгөө](../PLAN.md)

Материал: 2026-11-12. Энэ нь багшийн бэлтгэсэн хичээл; суралцагчийн хийсэн ажил, эзэмшлийн нотолгоо биш. Төлөвлөсөн 4–6 цаг нь уншлага, өөрийн туршилт, засвар, давтлагын баримжаа; агуулгын дээд хязгаар биш.

## Зорилго ба хэрэгтэй суурь

Энэ нэгжийн дараа **length/type/payload format-д read-only,bounds-check parser ба malformed tests байгуулна**. Сууриа шалгах жижиг ажил: 3 byte header+5 byte payload шаардсан ч нийт6 byte байвал хаана тасарсныг ол. Гацвал яг энэ үйлдлийг жижиг өгөгдлөөр давтаж нөхөөд үндсэн жишээндээ ор.

## Бодит жишээнээс ойлголт байгуулах

Parser нь byte sequence-ийг field утгууд болгоно. Өөрийн жижиг format сонгоё:version1 byte,length2 byte little-endian,payload UTF8. Оролтыг уншихын өмнө header-ийн3 byte байгаа эсэх,дараа length payload дотор багтаж буй эсэхийг шалгана. Хүссэн slice богино буцсан ч зөв мэт decode хийх нь truncation-г нууна.

Read-only parser эх bytearray/file-ийг өөрчлөхгүй. Version/type үл мэдэгдэх бол spec-ийн дагуу татгалзана;“ямар ч утгыг тааруулъя” гэж garbage-ийг success болгохгүй. Length нь дээд bound-тай,offset+length overflow-ийн эрсдэл fixed-width хэлэнд шалгагдана. Python integer overflow-гүй ч их length-ээс resource risk байж болно.

UTF8 decode strict mode invalid sequence-д алдана. Replacement character оруулаад чимээгүй үргэлжлүүлэх нь forensic observation-ийг өөрчилж болох тул loss-tolerant mode хэрэгтэй бол тусдаа нэр/contract-тай байна. Trailing bytes зөвшөөрөх эсэхийг мөн ил тогтооно.

## Багшийн алхамчилсан жишээ

Багш 01 02 00 D3 A8→version1,length2,payload Ө. 01 05 00 41 гэдэгт length5 ч1payload byte л байна→truncated payload. 01 01 00 FF→invalidUTF8. 02 01 00 41→unsupported version. 01 01 00 41 00→trailing byte;манай single-record contract-д reject. Эдгээр negative case нь parser-ийн үндсэн behavior.

## Хязгаар ба түгээмэл алдаа

Энэ parser PE/бүх binary format parser биш. Unknown field-ийг skip хийх policy нь version contract-оос хамаарна. Input bound-гүй parser DoS эрсдэлтэй.

## Чиглүүлэгтэй дадлага

Header,payload,version,UTF8,trailing,oversized length гэсэн6case-ийн expected error-ийг бичээд RED→GREEN parser хий.

**Hint 1:** Length уншихаас өмнө header bound шалга.

**Hint 2:** Decode зөв болсон ч payload length зөв гэсэн баталгаа биш.

Эхлээд өөрийн оролдлогыг хадгалж, дараа нь hint-ийг нэг нэгээр нээ. Багш эхний зөрсөн алхмыг зааж, зөв явсан хэсгийг хэвээр үлдээнэ. Тест эвдэрвэл таамаглал, бодит оролт, ажигласан гаралтыг хамт авч үз.

## Бие даасан өөрчилсөн ажил

Олон record дараалан ордог revision2spec гарга. Empty record,partial last record,unknown type ба resource bound-ийн contract/tests нэм;хуучин source-г дарж өөрчлөхгүй.

Хариу/гүйцэтгэсэн кодыг энэ хуудас урьдчилан өгөхгүй. Хадгалах санал: `practice/extended-curriculum/REV/REV-02/`. Өгөгдөл, дүрэм, өөрийн үр дүн, тайлбар, ашигласан тусламж, шалгаагүй хүрээг тусдаа тэмдэглэ.

## Шалгах ба хожим сэргээх

Өөрийн ажлыг дараах бодит нотолгоогоор шалга: **read-only,bounded length,version/type,header/payload truncation,strict UTF8,trailing/overflow/resource tests**. [Нэгдсэн рубрик](../../../ASSESSMENT.md)-ийн дөрвөн хэмжээсийг хэрэглэнэ: ≥7/8; арга хэрэглэх ба өөрчилсөн нөхцөлд шилжүүлэх тус бүр 2; зайлшгүй нөхцөлийг оноогоор нөхөхгүй.

Дараагийн суултад тэмдэглэлгүйгээр «Python slice богино буцахыг яагаад заавал bound-аар шалгах вэ?» гэж тайлбарла. 1–2 долоо хоногийн дараа багш өгөгдөл эсвэл нөхцөлийг дахин өөрчилж шалгана. Одоо эдгээрийг хийсэн гэж бүртгэхгүй.

## Багшийн лабораторийн файлууд

[Эх код, ажиллуулах команд, хүлээх/бодит гаралт ба хязгаар](../examples/README.md)-ыг энэ нэгжийн дараа ашигла. Энэ нь багшийн тусдаа жишээ; дээрх бие даасан өөрчилсөн ажлын бэлэн шийдэл биш. Хавтасны README тухайн код яг аль ойлголтыг хэрэгжүүлсэн, аль нь гар trace эсвэл native шалгалт хүлээж байгааг ялгана.

## Эх, хувилбар, шалгасан хүрээ

- [Python3.14 struct](https://docs.python.org/3.14/library/struct.html) — Byte Order,Size,and Alignment;unpack_from;error. 2026-11-12-нд нээж шалгасан хүрээ: explicit endian/boundary contract; native alignment default-ийг ялгасан.
- [Python3.14 Unicode HOWTO](https://docs.python.org/3.14/howto/unicode.html) — Definitions;Encodings;Python’s Unicode Support. 2026-11-12-нд нээж шалгасан хүрээ: codepoint/byte/UTF8-ийн ялгаа; display/font audit биш.

Эхийн санааг дээрх зохиомол кейс, өөрийн тооцоо/trace-ээр тайлбарласан; эхийн бүтэн хичээл, бодлогын шийдлийг хуулбарлаагүй. 2026-11-13-нд өөрийн version/length/UTF-8 format-ийн read-only parser, malformed/bounds/invalid UTF-8/trailing byte болон partial/coalesced frame-ийн тестийг бодитоор ажиллуулав. Ө/Ү/О/У кодлолын ялгаа шалгасан; font rendering QA биш. Native C эх ба compile/debug/inspection protocol бэлэн; actual native build, debugger, Ghidra UI acceptance хүлээгдэнэ.

Дараагийн алхам: энэ нэгжийн гаралтаа хадгалаад [REV-03](REV-03.md).

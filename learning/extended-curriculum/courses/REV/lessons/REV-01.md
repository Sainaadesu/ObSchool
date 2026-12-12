# REV-01 · Bytes, encoding, offsets, hypothesis

[Курсийн эхлэл](../README.md) · [Суултууд](../SESSIONS.md) · [Шалгуур](../CHECKPOINT.md) · [Төлөвлөгөө](../PLAN.md)

Материал: 2026-11-12. Энэ нь багшийн бэлтгэсэн хичээл; суралцагчийн хийсэн ажил, эзэмшлийн нотолгоо биш. Төлөвлөсөн 4–6 цаг нь уншлага, өөрийн туршилт, засвар, давтлагын баримжаа; агуулгын дээд хязгаар биш.

## Зорилго ба хэрэгтэй суурь

Энэ нэгжийн дараа **байт ажиглалт ба encoding/endian таамаглалыг differential input-аар ялгана**. Сууриа шалгах жижиг ажил: 0x01,0x00 гэсэн2 байтыг decimal1 эсвэл256 гэж унших боломжийг хэл. Гацвал яг энэ үйлдлийг жижиг өгөгдлөөр давтаж нөхөөд үндсэн жишээндээ ор.

## Бодит жишээнээс ойлголт байгуулах

Өөрийн програм нэр,тоо хадгалсан жижиг binary файл үүсгэсэн гэж төсөөлье. Файлыг текст гэж нээхэд сонин тэмдэг харагдсан нь файл эвдэрсэн гэсэн үг биш:байтууд ямар encoding/field-ээр тайлбарлагдах нь format-аас хамаарна. Offset нь файлын эхнээс хэдэн byte өнгөрснийг тоолсон байрлал.

01 00 гэсэн2 byte little-endian unsigned16-д1, big-endian-д256. “Энэ field урт” гэсэн таамгийг нэг файлд хараад батлахгүй. Нэрийн уртыг1,2,3 болгож дахин үүсгээд аль byte өөрчлөгдөхийг харьцуул. Өөрчилсөн нэг input variable шалтгааныг ялгахад тусална.

UTF8-д нэг codepoint олон byte байж болно. Монгол Ө үсгийн UTF8 нь2 byte; len(text) ба len(encoded) өөр хэмжүүр. Файлын уртын field нь byte count уу,codepoint count уу гэдгийг ялгах input шаардлагатай. Эх файлын хуулбар/hash,source/tool/version,observation/inference-ийг тусад нь хадгал.

## Багшийн алхамчилсан жишээ

Багшийн owned fixture 01 02 00 D3 A8 гэж байг:version1,length2little-endian,UTF8 Ө. Энэ тайлбар нь багшийн spec мэдэгдсэн teacher example. ASCII A үед01 01 00 41 болно. Нэрийн codepoint count ижил1 ч payload byte2→1 болсон нь length byte-count гэсэн hypothesis-г ялгана. Үл мэдэх бодит файлд энэ4/5 байтыг шууд ижил spec гэж зарлахгүй.

## Хязгаар ба түгээмэл алдаа

Hex pattern танигдсан нь бүх format эсвэл file safety батлахгүй. Unknown executable ажиллуулахгүй. Ө/О/У/Ү өөр codepoint байгааг encoding test хийж болох ч font rendering тусдаа.

## Чиглүүлэгтэй дадлага

A,Ө,ӨҮ гэсэн3owned fixture-ийн hex/offset/byte length хүснэгт гарга. Endian-ийн хоёр hypothesis-д ялгах дараагийн input сонго.

**Hint 1:** Length field-ийн хэмжих нэгжийг эхлээд асуу.

**Hint 2:** Нэг input variable-ийг л өөрчилж харьцуул.

Эхлээд өөрийн оролдлогыг хадгалж, дараа нь hint-ийг нэг нэгээр нээ. Багш эхний зөрсөн алхмыг зааж, зөв явсан хэсгийг хэвээр үлдээнэ. Тест эвдэрвэл таамаглал, бодит оролт, ажигласан гаралтыг хамт авч үз.

## Бие даасан өөрчилсөн ажил

Signedness эсвэл32 bit length-тэй өөр fixture зохио. Хоёр hypothesis-г ялгах boundary input,byte map,батлагдаагүй талуудыг report-д бич.

Хариу/гүйцэтгэсэн кодыг энэ хуудас урьдчилан өгөхгүй. Хадгалах санал: `practice/extended-curriculum/REV/REV-01/`. Өгөгдөл, дүрэм, өөрийн үр дүн, тайлбар, ашигласан тусламж, шалгаагүй хүрээг тусдаа тэмдэглэ.

## Шалгах ба хожим сэргээх

Өөрийн ажлыг дараах бодит нотолгоогоор шалга: **owned source/hash,offset/byte/codepoint ялгаа,endian hypothesis,differential input,observation/inference table**. [Нэгдсэн рубрик](../../../ASSESSMENT.md)-ийн дөрвөн хэмжээсийг хэрэглэнэ: ≥7/8; арга хэрэглэх ба өөрчилсөн нөхцөлд шилжүүлэх тус бүр 2; зайлшгүй нөхцөлийг оноогоор нөхөхгүй.

Дараагийн суултад тэмдэглэлгүйгээр «нэг үсэг яагаад нэг byte байх албагүй вэ?» гэж тайлбарла. 1–2 долоо хоногийн дараа багш өгөгдөл эсвэл нөхцөлийг дахин өөрчилж шалгана. Одоо эдгээрийг хийсэн гэж бүртгэхгүй.

## Багшийн лабораторийн файлууд

[Эх код, ажиллуулах команд, хүлээх/бодит гаралт ба хязгаар](../examples/README.md)-ыг энэ нэгжийн дараа ашигла. Энэ нь багшийн тусдаа жишээ; дээрх бие даасан өөрчилсөн ажлын бэлэн шийдэл биш. Хавтасны README тухайн код яг аль ойлголтыг хэрэгжүүлсэн, аль нь гар trace эсвэл native шалгалт хүлээж байгааг ялгана.

## Эх, хувилбар, шалгасан хүрээ

- [Python3.14 struct](https://docs.python.org/3.14/library/struct.html) — Byte Order,Size,and Alignment;unpack_from;error. 2026-11-12-нд нээж шалгасан хүрээ: explicit endian/boundary contract; native alignment default-ийг ялгасан.
- [Python3.14 Unicode HOWTO](https://docs.python.org/3.14/howto/unicode.html) — Definitions;Encodings;Python’s Unicode Support. 2026-11-12-нд нээж шалгасан хүрээ: codepoint/byte/UTF8-ийн ялгаа; display/font audit биш.

Эхийн санааг дээрх зохиомол кейс, өөрийн тооцоо/trace-ээр тайлбарласан; эхийн бүтэн хичээл, бодлогын шийдлийг хуулбарлаагүй. 2026-11-13-нд өөрийн version/length/UTF-8 format-ийн read-only parser, malformed/bounds/invalid UTF-8/trailing byte болон partial/coalesced frame-ийн тестийг бодитоор ажиллуулав. Ө/Ү/О/У кодлолын ялгаа шалгасан; font rendering QA биш. Native C эх ба compile/debug/inspection protocol бэлэн; actual native build, debugger, Ghidra UI acceptance хүлээгдэнэ.

Дараагийн алхам: энэ нэгжийн гаралтаа хадгалаад [REV-02](REV-02.md).

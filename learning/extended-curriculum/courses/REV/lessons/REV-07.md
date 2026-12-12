# REV-07 · Local protocol ба differential analysis

[Курсийн эхлэл](../README.md) · [Суултууд](../SESSIONS.md) · [Шалгуур](../CHECKPOINT.md) · [Төлөвлөгөө](../PLAN.md)

Материал: 2026-11-12. Энэ нь багшийн бэлтгэсэн хичээл; суралцагчийн хийсэн ажил, эзэмшлийн нотолгоо биш. Төлөвлөсөн 4–6 цаг нь уншлага, өөрийн туршилт, засвар, давтлагын баримжаа; агуулгын дээд хязгаар биш.

## Зорилго ба хэрэгтэй суурь

Энэ нэгжийн дараа **local message framing/state-ийг differential input ба truncated parser tests-ээр шинжилнэ**. Сууриа шалгах жижиг ажил: нэг stream read нь яг нэг message буцаана гэсэн таамгийг шалга. Гацвал яг энэ үйлдлийг жижиг өгөгдлөөр давтаж нөхөөд үндсэн жишээндээ ор.

## Бодит жишээнээс ойлголт байгуулах

Өөрийн sender нэг message-ийг length+type+payload хэлбэрээр byte stream-д бичдэг байг. Receiver нэг удаа уншихад message хэсэгчлэн эсвэл хоёр message нийлээд ирж болно. Framing гэдэг нь byte stream-ээс message boundary таних дүрэм. Transport read boundary ба application message boundary ижил биш.

Header-ийн declared length хэдэн byte хамрахыг spec-д бич:type орох уу,payload луу? Receiver partial header/payload-ийг buffer-т хадгалж дараагийн byte-г хүлээнэ. EOF ирэхэд дутуу message байвал truncated error. Max length ба unknown type-д resource/validation policy хэрэгтэй.

Differential analysis-д нэг input field өөрчлөөд encoded bytes-ийг харьцуул. Protocol state байвал handshake→ready→message гэсэн зөв дараалал;invalid state-д зөв байттай message ч татгалзаж болно. Stateful contract-ийг stateless parser output-той андуурахгүй.

## Багшийн алхамчилсан жишээ

Багш frame=type1 byte+length2 byte+UTF8payload. Two frames encode(A),encode(Ө)-г stream болгон нийлүүлээд1 byte-ээр feed хийнэ;decoder бүтэн payload иртэл message гаргахгүй. Сүүлийн byte-г хасаад EOF өгвөл truncated. Type99 бол spec-д байхгүй учраас reject. Localfixture нь real socket packet capture биш;stream chunking-ийг deterministic загварчилна.

## Хязгаар ба түгээмэл алдаа

TCP read/message boundary assumption-ийг буруу тогтоохгүй. Encryption/compression нэмбэл analysis boundary өөрчлөгдөнө. Бусдын network traffic/sniffing энэ lab-д орохгүй.

## Чиглүүлэгтэй дадлага

Нэг frame-ийг1/2/бүтэн chunk-аар feed хийх expected output бич.2 frame merged,truncatedEOF,unknown type тест гарга.

**Hint 1:** Buffer дотор complete frame хүрэлцэх эсэхийг шалгасны дараа consume хий.

**Hint 2:** Declared length-д header ордог эсэхээ spec-ийн эхэнд бич.

Эхлээд өөрийн оролдлогыг хадгалж, дараа нь hint-ийг нэг нэгээр нээ. Багш эхний зөрсөн алхмыг зааж, зөв явсан хэсгийг хэвээр үлдээнэ. Тест эвдэрвэл таамаглал, бодит оролт, ажигласан гаралтыг хамт авч үз.

## Бие даасан өөрчилсөн ажил

Handshake state эсвэл protocolversion2 нэм. Ижил message өөр state-д зөв/буруу болох case,resource bound,chunk-invariance тест гарга.

Хариу/гүйцэтгэсэн кодыг энэ хуудас урьдчилан өгөхгүй. Хадгалах санал: `practice/extended-curriculum/REV/REV-07/`. Өгөгдөл, дүрэм, өөрийн үр дүн, тайлбар, ашигласан тусламж, шалгаагүй хүрээг тусдаа тэмдэглэ.

## Шалгах ба хожим сэргээх

Өөрийн ажлыг дараах бодит нотолгоогоор шалга: **framing spec,partial/coalesced chunks,EOF/truncation,max/unknown type,state transition ба local-model boundary**. [Нэгдсэн рубрик](../../../ASSESSMENT.md)-ийн дөрвөн хэмжээсийг хэрэглэнэ: ≥7/8; арга хэрэглэх ба өөрчилсөн нөхцөлд шилжүүлэх тус бүр 2; зайлшгүй нөхцөлийг оноогоор нөхөхгүй.

Дараагийн суултад тэмдэглэлгүйгээр «stream read boundary-г message boundary гэж яагаад үзэж болохгүй вэ?» гэж тайлбарла. 1–2 долоо хоногийн дараа багш өгөгдөл эсвэл нөхцөлийг дахин өөрчилж шалгана. Одоо эдгээрийг хийсэн гэж бүртгэхгүй.

## Багшийн лабораторийн файлууд

[Эх код, ажиллуулах команд, хүлээх/бодит гаралт ба хязгаар](../examples/README.md)-ыг энэ нэгжийн дараа ашигла. Энэ нь багшийн тусдаа жишээ; дээрх бие даасан өөрчилсөн ажлын бэлэн шийдэл биш. Хавтасны README тухайн код яг аль ойлголтыг хэрэгжүүлсэн, аль нь гар trace эсвэл native шалгалт хүлээж байгааг ялгана.

## Эх, хувилбар, шалгасан хүрээ

- [Python3.14 struct](https://docs.python.org/3.14/library/struct.html) — Byte Order,Size,and Alignment;unpack_from;error. 2026-11-12-нд нээж шалгасан хүрээ: explicit endian/boundary contract; native alignment default-ийг ялгасан.

Эхийн санааг дээрх зохиомол кейс, өөрийн тооцоо/trace-ээр тайлбарласан; эхийн бүтэн хичээл, бодлогын шийдлийг хуулбарлаагүй. 2026-11-13-нд өөрийн version/length/UTF-8 format-ийн read-only parser, malformed/bounds/invalid UTF-8/trailing byte болон partial/coalesced frame-ийн тестийг бодитоор ажиллуулав. Ө/Ү/О/У кодлолын ялгаа шалгасан; font rendering QA биш. Native C эх ба compile/debug/inspection protocol бэлэн; actual native build, debugger, Ghidra UI acceptance хүлээгдэнэ.

Дараагийн алхам: энэ нэгжийн гаралтаа хадгалаад [REV-08](REV-08.md).

# INFO-07 · Channel capacity, lossy coding

[Курсийн эхлэл](../README.md) · [Суултууд](../SESSIONS.md) · [Шалгуур](../CHECKPOINT.md) · [Төлөвлөгөө](../PLAN.md)

Материал: 2026-11-12. Энэ нь багшийн бэлтгэсэн хичээл; суралцагчийн хийсэн ажил, эзэмшлийн нотолгоо биш. Төлөвлөсөн 3–5 цаг нь уншлага, өөрийн туршилт, засвар, давтлагын баримжаа; агуулгын дээд хязгаар биш.

## Зорилго ба хэрэгтэй суурь

Энэ нэгжийн дараа **channel capacity-ийн нөхцөл, code rate ба lossy distortion-ийн солилцоог ялгана**. Сууриа шалгах жижиг ажил: эхийн1 битийг3 channel bit болгосон repetition code-ийн rate-г бод. Гацвал яг энэ үйлдлийг жижиг өгөгдлөөр давтаж нөхөөд үндсэн жишээндээ ор.

## Бодит жишээнээс ойлголт байгуулах

Суваг нэг хэрэглэлтэд нэг input symbol авч noise-той output өгдөг загвар байг. Code rate R нь хэдэн information bit-ийг хэдэн channel use-ээр дамжуулсны харьцаа. Repetition3-ийн R=1/3. Channel capacity C нь тодорхой сувгийн загварт input distribution-оор оновчилсон achievable information rate-ийн хил юм; одоо хэмжсэн интернетийн Мбит/секундтэй шууд адил биш.

Discrete memoryless channel-д нэг use-ийн noise бусад use-ээс загварын дагуу үл хамаарна. Capacity theorem-ийн operational санаа нь хангалттай урт зөв кодтой үед R<C дотор error probability-г маш бага болгох боломж; дурын богино код zero-error болно гэсэн амлалт биш. Finite blocklength, latency, decoder complexity-ийн өртөг тусдаа.

Lossy compression-д эхийг яг буцаах шаардлагыг сулруулж distortion хэмжүүрээр хүлээн зөвшөөрөх алдагдал тогтооно. Температурыг бүхэл градус руу дугуйлахад байт цөөрч болох ч хэмжилт өөрчлөгдөнө. Ямар алдагдал хэрэглэгчийн зорилгод аюулгүйг нэг математик average дангаар шийдэхгүй.

## Багшийн алхамчилсан жишээ

Багш binary symmetric channel p=.1 загварт C=1−h2(.1)≈.531 бит/use гэсэн тооцоо авна. Repetition3 R≈.333 нь C-ээс бага боловч яг энэ код хамгийн сайн эсвэл zero-error гэсэн үг биш. p=.5 үед output input-аас information өгөхгүй, C=0; энэ нь математик noise model-ийн дүгнэлт.

Lossy жишээ: эх [20.2,20.7]→[20,21]. Squared error=.04,.09, mean=.065 градус². Max absolute error=.3 градус. “0.065 алдаа” гэж нэгжгүй бичвэл хэмжүүрийн утга алдагдана.

## Хязгаар ба түгээмэл алдаа

Memoryless assumption болон asymptotic theorem-ийг real channel-ийн guarantee болгохгүй. Mean distortion бага ч ганц аюултай outlier нуугдаж болно. Text/password зэрэгт lossy сонголт тохирохгүй.

## Чиглүүлэгтэй дадлага

p=0,.1,.5 гэсэн binary channel-ийн capacity-ийн утгыг тайлбарла. Нэг numeric sample-д mean squared ба max absolute distortion-ийг тусдаа бод.

**Hint 1:** Rate-ийн denominator нь channel use; хугацаа биш байж болно.

**Hint 2:** Distortion function-ээ тооцоолохоос өмнө тодорхойл.

Эхлээд өөрийн оролдлогыг хадгалж, дараа нь hint-ийг нэг нэгээр нээ. Багш эхний зөрсөн алхмыг зааж, зөв явсан хэсгийг хэвээр үлдээнэ. Тест эвдэрвэл таамаглал, бодит оролт, ажигласан гаралтыг хамт авч үз.

## Бие даасан өөрчилсөн ажил

Үсгийн зурвас ба мэдрэгчийн хэмжилт хоёрт lossless/lossy шаардлага сонго. Latency block-size-ийн шинэ хязгаарт capacity theorem-ээс юу дүгнэж болохгүйг бич.

Хариу/гүйцэтгэсэн кодыг энэ хуудас урьдчилан өгөхгүй. Хадгалах санал: `practice/extended-curriculum/INFO/INFO-07/`. Өгөгдөл, дүрэм, өөрийн үр дүн, тайлбар, ашигласан тусламж, шалгаагүй хүрээг тусдаа тэмдэглэ.

## Шалгах ба хожим сэргээх

Өөрийн ажлыг дараах бодит нотолгоогоор шалга: **rate/capacity/throughput units, memoryless/asymptotic assumptions, distortion definition+unit, finite-code limits**. [Нэгдсэн рубрик](../../../ASSESSMENT.md)-ийн дөрвөн хэмжээсийг хэрэглэнэ: ≥7/8; арга хэрэглэх ба өөрчилсөн нөхцөлд шилжүүлэх тус бүр 2; зайлшгүй нөхцөлийг оноогоор нөхөхгүй.

Дараагийн суултад тэмдэглэлгүйгээр «R<C гэдгээр дурын сонгосон богино кодын zero-error яагаад батлагдахгүй вэ?» гэж тайлбарла. 1–2 долоо хоногийн дараа багш өгөгдөл эсвэл нөхцөлийг дахин өөрчилж шалгана. Одоо эдгээрийг хийсэн гэж бүртгэхгүй.

## Багшийн лабораторийн файлууд

[Эх код, ажиллуулах команд, хүлээх/бодит гаралт ба хязгаар](../examples/README.md)-ыг энэ нэгжийн дараа ашигла. Энэ нь багшийн тусдаа жишээ; дээрх бие даасан өөрчилсөн ажлын бэлэн шийдэл биш. Хавтасны README тухайн код яг аль ойлголтыг хэрэгжүүлсэн, аль нь гар trace эсвэл native шалгалт хүлээж байгааг ялгана.

## Эх, хувилбар, шалгасан хүрээ

- [MIT6.441 Chapter16 Channel Capacity](https://ocw.mit.edu/courses/6-441-information-theory-spring-2016/f417578e714d472cb08d463825e45f03_MIT6_441S16_chapter_16.pdf) — §16.2 Channels and channel capacity; §16.4 DMC examples. 2026-11-12-нд нээж шалгасан хүрээ: 15 хуудаст PDF-ийн memoryless channel ба capacity-ийн нөхцөл.
- [MIT6.441 Chapter23 Rate-Distortion](https://ocw.mit.edu/courses/6-441-information-theory-spring-2016/880c39878ba7dc35a5fbb35758d42a69_MIT6_441S16_chapter_23.pdf) — §23.1 Scalar quantization; §23.2 vector quantization. 2026-11-12-нд нээж шалгасан хүрээ: 11 хуудаст PDF-ийн distortion бүхий loss-ийн загвар.

Эхийн санааг дээрх зохиомол кейс, өөрийн тооцоо/trace-ээр тайлбарласан; эхийн бүтэн хичээл, бодлогын шийдлийг хуулбарлаагүй. 2026-11-13-нд finite probability normalization, entropy, H(X|Y), MI, prefix code round-trip ба invalid/truncated stream, deterministic parity/majority fixture-ийн тестийг бодитоор ажиллуулав. Huffman модын гар тооцоо, coding/capacity theorem-ийн тайлбар нь тусдаа; real channel, asymptotic proof эсвэл cryptographic integrity шалгаагүй.

Дараагийн алхам: энэ нэгжийн гаралтаа хадгалаад [INFO-08](INFO-08.md).
